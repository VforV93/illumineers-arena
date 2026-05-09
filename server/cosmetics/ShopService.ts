/**
 * ShopService.ts — Phase 4 (PR6)
 *
 * Read API for the Prize Wall + orchestration of purchases. Purchase logic
 * lives in shopUtils.purchaseItemWithClientAsync (transactional). This service
 * adds: rotation-view assembly with affordability bucketization + per-user
 * remaining counts, and balance-aware affordability classification.
 */

import { getMongoDbServiceAsync } from '../services/MongoDBService';
import type {
    AffordabilityBucket,
    IShopOffer,
    IShopPurchase,
    IShopRotation,
    IShopRotationView,
} from './ShopTypes';
import { ShopPurchaseError, type IPurchaseParams } from './shopUtils';
import { logger } from '../logger';

const ALMOST_THERE_DEFICIT_RATIO = 0.25;

/**
 * Minimal MongoDBService surface used by ShopService — defined here so tests
 * can inject a fake without depending on the full service.
 */
export interface IShopMongoServiceLike {
    getActiveShopRotationAsync(now?: Date): Promise<IShopRotation | null>;
    countUserPurchasesForRotationAsync(
        userId: string,
        rotationId: string,
        rotationVersion: number
    ): Promise<Map<string, number>>;
    purchaseShopItemInTransactionAsync(params: IPurchaseParams): Promise<IShopPurchase | null>;
    getWalletAsync(userId: string): Promise<{ tixBalance: number } | null>;
}

class ShopServiceImpl {
    private mongoOverride: IShopMongoServiceLike | null = null;

    /** Test-only — inject a fake MongoDBService implementation. */
    public _setMongoServiceForTesting(svc: IShopMongoServiceLike | null): void {
        this.mongoOverride = svc;
    }

    private async getMongoServiceAsync(): Promise<IShopMongoServiceLike | null> {
        if (this.mongoOverride) {
            return this.mongoOverride;
        }
        const svc = await getMongoDbServiceAsync();
        return svc as IShopMongoServiceLike | null;
    }

    /**
     * Pure: classifies affordability based on user balance vs item price.
     *  - 'affordable': balance >= price.
     *  - 'almostThere': deficit (price - balance) is at most 25 percent of the price.
     *  - 'premium': otherwise.
     */
    public categorizeAffordability(priceTix: number, balance: number): AffordabilityBucket {
        if (priceTix === 0) {
            return 'affordable';
        }
        if (balance >= priceTix) {
            return 'affordable';
        }
        const deficit = priceTix - balance;
        if (deficit <= priceTix * ALMOST_THERE_DEFICIT_RATIO) {
            return 'almostThere';
        }
        return 'premium';
    }

    /**
     * Returns the active rotation (if any) projected as a IShopRotationView for
     * the calling user — affordability + perUserRemaining computed per item.
     * Returns null when no rotation is active right now.
     *
     * Uses {@link MongoDBService.getActiveShopRotationAsync}: when several rotations
     * overlap in time, the **highest `version`** wins (see that method’s docs).
     */
    public async getActiveRotationViewAsync(
        userId: string,
        now: Date = new Date()
    ): Promise<IShopRotationView | null> {
        const dbService = await this.getMongoServiceAsync();
        if (!dbService) {
            return null;
        }

        const rotation = await dbService.getActiveShopRotationAsync(now);
        if (!rotation) {
            return null;
        }

        const wallet = await dbService.getWalletAsync(userId);
        const balance = wallet?.tixBalance ?? 0;

        const userCounts = await dbService.countUserPurchasesForRotationAsync(
            userId,
            rotation.rotationId,
            rotation.version
        );

        const offers: IShopOffer[] = rotation.items.map((item) => {
            const purchased = userCounts.get(item.itemKey) ?? 0;
            const remaining = Math.max(0, item.perUserLimit - purchased);
            return {
                itemKey: item.itemKey,
                priceTix: item.priceTix,
                perUserLimit: item.perUserLimit,
                perUserPurchased: purchased,
                perUserRemaining: remaining,
                soldCount: item.soldCount,
                totalLimit: item.totalLimit,
                affordability: this.categorizeAffordability(item.priceTix, balance),
            };
        });

        return {
            rotationId: rotation.rotationId,
            version: rotation.version,
            startsAt: rotation.startsAt,
            endsAt: rotation.endsAt,
            segments: rotation.segments,
            items: offers,
        };
    }

    /**
     * Wraps the transactional purchase primitive. Returns the purchase
     * record on success; null on idempotent retry; throws ShopPurchaseError
     * on policy violation. rotationVersion must match the currently active
     * rotation returned by getActiveShopRotationAsync.
     */
    public async purchaseAsync(
        userId: string,
        itemKey: string,
        expectedPriceTix: number,
        rotationVersion: number
    ): Promise<IShopPurchase | null> {
        const dbService = await this.getMongoServiceAsync();
        if (!dbService) {
            throw new ShopPurchaseError('NO_ACTIVE_ROTATION', 'Database unavailable');
        }
        const rotation = await dbService.getActiveShopRotationAsync();
        if (!rotation) {
            throw new ShopPurchaseError('NO_ACTIVE_ROTATION', 'No active rotation');
        }
        if (rotation.version !== rotationVersion) {
            throw new ShopPurchaseError(
                'NO_ACTIVE_ROTATION',
                'Shop rotation has changed; refresh and try again'
            );
        }
        try {
            return await dbService.purchaseShopItemInTransactionAsync({
                userId,
                rotationId: rotation.rotationId,
                rotationVersion,
                itemKey,
                expectedPriceTix,
            });
        } catch (err) {
            if (err instanceof ShopPurchaseError) {
                throw err;
            }
            logger.error('ShopService.purchaseAsync unexpected error:', err);
            throw err;
        }
    }
}

export const shopService = new ShopServiceImpl();
