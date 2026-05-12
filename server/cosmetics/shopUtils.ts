/**
 * shopUtils.ts — Phase 4 (PR6)
 *
 * Transactional Prize Wall purchase primitive. Single Mongo session.withTransaction
 * wrapping five steps:
 *   1. Re-read rotation; validate window, item presence, price, perUserLimit, totalLimit.
 *   2. Insert SHOP_purchases (unique dedupKey ⇒ idempotent on retry).
 *   3. Debit Tix via TIX_ledger + TIX_wallets.$inc (mirrors creditTixWithClientAsync).
 *      Reject if balance would go below zero (rolled back).
 *   4. Insert INV_grants + $push to INV_userInventories.items.
 *   5. $inc soldCount on the matched rotation item.
 *
 * On duplicate dedupKey returns null (idempotent retry path). On policy
 * violations (balance, perUserLimit, etc.) throws ShopPurchaseError; the
 * transaction aborts and no partial state is written.
 */

import type { MongoClient, UpdateFilter, Document } from 'mongodb';
import { type Db } from 'mongodb';
import { COLLECTION_NAMES } from '../services/MongoDBService';
import type { IShopPurchase, IShopRotation, IShopRotationItem } from './ShopTypes';
import type { IInventoryItem } from './InventoryTypes';
import { TixDebitReason } from '../wallet/WalletTypes';

export type ShopPurchaseErrorCode =
  | 'NO_ACTIVE_ROTATION'
  | 'ITEM_NOT_IN_ROTATION'
  | 'PRICE_MISMATCH'
  | 'PER_USER_LIMIT_REACHED'
  | 'TOTAL_LIMIT_REACHED'
  | 'INSUFFICIENT_BALANCE';

export class ShopPurchaseError extends Error {
    public readonly code: ShopPurchaseErrorCode;

    public constructor(code: ShopPurchaseErrorCode, message: string) {
        super(message);
        this.name = 'ShopPurchaseError';
        this.code = code;
    }
}

export interface IPurchaseParams {
    userId: string;
    rotationId: string;
    rotationVersion: number;
    itemKey: string;
    expectedPriceTix: number;
    now?: Date;
}

export async function purchaseItemWithClientAsync(
    client: MongoClient,
    db: Db,
    params: IPurchaseParams
): Promise<IShopPurchase | null> {
    const session = client.startSession();
    let result: IShopPurchase | null = null;

    try {
        await session.withTransaction(async () => {
            const now = (params.now ?? new Date()).toISOString();
            const v = params.rotationVersion;
            const dedupKey = `shopPurchase:${params.rotationId}:v${v}:${params.userId}:${params.itemKey}`;
            const tixDedupKey = `shopPurchaseTix:${params.rotationId}:v${v}:${params.userId}:${params.itemKey}`;
            const grantDedupKey = `shopPurchaseGrant:${params.rotationId}:v${v}:${params.userId}:${params.itemKey}`;

            // 0. Idempotency check — if dedupKey already exists this is a retry; skip all writes.
            const existingPurchase = await db.collection(COLLECTION_NAMES.SHOP_PURCHASES).findOne(
                { dedupKey },
                { session }
            );
            if (existingPurchase) {
                // Already completed; signal idempotent path to caller.
                result = null;
                return;
            }

            // 1. Re-read rotation inside the transaction
            const rotationDoc = await db.collection(COLLECTION_NAMES.SHOP_ROTATIONS).findOne(
                { rotationId: params.rotationId, version: params.rotationVersion },
                { session }
            );
            if (!rotationDoc) {
                throw new ShopPurchaseError(
                    'NO_ACTIVE_ROTATION',
                    `Rotation ${params.rotationId} v${params.rotationVersion} not found`
                );
            }
            const rotation = rotationDoc as unknown as IShopRotation;

            if (rotation.version !== params.rotationVersion) {
                throw new ShopPurchaseError(
                    'NO_ACTIVE_ROTATION',
                    `Rotation ${params.rotationId} version mismatch (expected ${params.rotationVersion})`
                );
            }

            if (rotation.isActive === false) {
                throw new ShopPurchaseError(
                    'NO_ACTIVE_ROTATION',
                    `Rotation ${params.rotationId} v${params.rotationVersion} is not active`
                );
            }

            if (now < rotation.startsAt || now >= rotation.endsAt) {
                throw new ShopPurchaseError(
                    'NO_ACTIVE_ROTATION',
                    `Rotation ${params.rotationId} v${params.rotationVersion} is outside its time window at ${now}`
                );
            }

            const item = rotation.items.find((i: IShopRotationItem) => i.itemKey === params.itemKey);
            if (!item) {
                throw new ShopPurchaseError('ITEM_NOT_IN_ROTATION', `Item ${params.itemKey} not in rotation ${params.rotationId}`);
            }

            if (item.priceTix !== params.expectedPriceTix) {
                throw new ShopPurchaseError(
                    'PRICE_MISMATCH',
                    `Price changed: expected ${params.expectedPriceTix}, actual ${item.priceTix}`
                );
            }

            if (item.totalLimit !== undefined && item.soldCount >= item.totalLimit) {
                throw new ShopPurchaseError('TOTAL_LIMIT_REACHED', `Item ${params.itemKey} sold out`);
            }

            // Per-user limit: count prior purchases for this user × rotation × item
            const userPurchases = await db.collection(COLLECTION_NAMES.SHOP_PURCHASES).countDocuments(
                {
                    userId: params.userId,
                    rotationId: params.rotationId,
                    rotationVersion: params.rotationVersion,
                    itemKey: params.itemKey,
                },
                { session }
            );
            if (userPurchases >= item.perUserLimit) {
                throw new ShopPurchaseError(
                    'PER_USER_LIMIT_REACHED',
                    `User ${params.userId} has already purchased ${item.perUserLimit} of ${params.itemKey}`
                );
            }

            // 2. Validate balance before writing (ensures no partial writes on INSUFFICIENT_BALANCE)
            const walletDoc = await db.collection(COLLECTION_NAMES.TIX_WALLETS).findOne(
                { userId: params.userId },
                { session }
            );
            const currentBalance = (walletDoc as { tixBalance?: number } | null)?.tixBalance ?? 0;
            const balanceAfter = currentBalance - item.priceTix;
            if (balanceAfter < 0) {
                throw new ShopPurchaseError(
                    'INSUFFICIENT_BALANCE',
                    `User ${params.userId} balance ${currentBalance} insufficient for ${item.priceTix} Tix purchase`
                );
            }

            // 3. Insert SHOP_purchases — E11000 if dedupKey already exists (idempotent retry path)
            const purchase: IShopPurchase = {
                userId: params.userId,
                rotationId: params.rotationId,
                rotationVersion: params.rotationVersion,
                itemKey: params.itemKey,
                priceTix: item.priceTix,
                dedupKey,
                createdAt: now,
            };
            await db.collection(COLLECTION_NAMES.SHOP_PURCHASES).insertOne(
                purchase as unknown as Record<string, unknown>,
                { session }
            );

            // 4. Debit Tix (balance already validated above)
            await db.collection(COLLECTION_NAMES.TIX_LEDGER).insertOne(
                {
                    userId: params.userId,
                    amount: -item.priceTix,
                    balanceAfter,
                    reason: TixDebitReason.ShopPurchase,
                    dedupKey: tixDedupKey,
                    createdAt: now,
                    metadata: {
                        rotationId: params.rotationId,
                        rotationVersion: params.rotationVersion,
                        itemKey: params.itemKey,
                    },
                } as unknown as Record<string, unknown>,
                { session }
            );

            await db.collection(COLLECTION_NAMES.TIX_WALLETS).findOneAndUpdate(
                { userId: params.userId },
                {
                    $inc: { tixBalance: -item.priceTix },
                    $set: { updatedAt: now },
                    $setOnInsert: { userId: params.userId },
                },
                { upsert: true, session }
            );

            // 4. Insert INV_grants + push to inventory.items
            await db.collection(COLLECTION_NAMES.INV_GRANTS).insertOne(
                {
                    userId: params.userId,
                    itemKey: params.itemKey,
                    source: 'shopPurchase',
                    context: { shopRotationId: params.rotationId, shopRotationVersion: params.rotationVersion },
                    dedupKey: grantDedupKey,
                    createdAt: now,
                } as unknown as Record<string, unknown>,
                { session }
            );

            const inventoryItem: IInventoryItem = {
                itemKey: params.itemKey,
                source: 'shopPurchase',
                grantedAt: now,
                context: { shopRotationId: params.rotationId, shopRotationVersion: params.rotationVersion },
                dedupKey: grantDedupKey,
            };
            await db.collection(COLLECTION_NAMES.INV_USER_INVENTORIES).updateOne(
                { userId: params.userId },
                {
                    $push: {
                        items: inventoryItem as unknown,
                    } as unknown as UpdateFilter<Document>,
                    $set: { updatedAt: now },
                    $setOnInsert: {
                        userId: params.userId,
                        equipped: {},
                    },
                } as unknown as UpdateFilter<Document>,
                { upsert: true, session }
            );

            // 5. Increment soldCount on the matched rotation item
            await db.collection(COLLECTION_NAMES.SHOP_ROTATIONS).updateOne(
                {
                    rotationId: params.rotationId,
                    version: params.rotationVersion,
                    'items.itemKey': params.itemKey,
                },
                { $inc: { 'items.$.soldCount': 1 } },
                { session }
            );

            result = purchase;
        });

        return result;
    } catch (err: unknown) {
        if (err instanceof ShopPurchaseError) {
            throw err;
        }
        // E11000 on SHOP_purchases.dedupKey ⇒ idempotent retry path
        if (
            typeof err === 'object' &&
            err !== null &&
            'code' in err &&
            (err as Record<string, unknown>).code === 11000
        ) {
            return null;
        }
        throw err;
    } finally {
        await session.endSession();
    }
}
