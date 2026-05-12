/**
 * grantUtils.ts — Phase 2 (PR4a)
 *
 * Transactional inventory grant primitive — mirrors creditTixWithClientAsync
 * for the wallet. Inserts into INV_grants (unique dedupKey), pushes the
 * corresponding IInventoryItem into INV_userInventories.items, atomically.
 * On duplicate dedupKey returns null (idempotent retry path).
 */

import type { MongoClient } from 'mongodb';
import { type Db } from 'mongodb';
import { COLLECTION_NAMES } from '../services/MongoDBService';
import type { IInventoryGrant, IInventoryItem } from './InventoryTypes';

export async function grantInventoryItemWithClientAsync(
    client: MongoClient,
    db: Db,
    grant: Omit<IInventoryGrant, '_id'>
): Promise<IInventoryItem | null> {
    // Runtime safety guard — IInventoryGrant.source is typed as PersistedGrantSource
    // (excludes 'rolePerk') but this guard catches any bypasses at runtime.
    if ((grant.source as string) === 'rolePerk') {
        throw new Error(
            'grantInventoryItemWithClientAsync: source "rolePerk" must never be persisted. ' +
            'Role-perk items are synthesised at read time in InventoryService.listAsync.'
        );
    }
    const session = client.startSession();
    let result: IInventoryItem | null = null;

    try {
        await session.withTransaction(async () => {
            const now = grant.createdAt;

            // 1. Insert ledger entry — E11000 if dedupKey already exists
            await db.collection(COLLECTION_NAMES.INV_GRANTS).insertOne(
                grant as unknown as Record<string, unknown>,
                { session }
            );

            // 2. Build the inventory item from the grant
            const item: IInventoryItem = {
                itemKey: grant.itemKey,
                source: grant.source,
                grantedAt: now,
                context: grant.context,
                dedupKey: grant.dedupKey,
            };

            // 3. Upsert user inventory: append item to items[], $setOnInsert equipped:{}
            await db.collection(COLLECTION_NAMES.INV_USER_INVENTORIES).updateOne(
                { userId: grant.userId },
                {
                    $push: { items: item },
                    $set: { updatedAt: now },
                    $setOnInsert: {
                        userId: grant.userId,
                        equipped: {},
                    },
                } as unknown as Record<string, unknown>,
                { upsert: true, session }
            );

            result = item;
        });

        return result;
    } catch (err: unknown) {
        // E11000: dedupKey already exists — idempotent path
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
