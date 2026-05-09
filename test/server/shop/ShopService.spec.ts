/**
 * ShopService.spec.ts
 *
 * Service-level tests for affordability bucketization, rotation view
 * assembly, and purchase orchestration. Injects a FakeShopMongoService
 * via shopService._setMongoServiceForTesting().
 */

import { shopService, type IShopMongoServiceLike } from '../../../server/cosmetics/ShopService';
import { ShopPurchaseError, type IPurchaseParams } from '../../../server/cosmetics/shopUtils';
import type { IShopPurchase, IShopRotation } from '../../../server/cosmetics/ShopTypes';

class FakeShopMongoService implements IShopMongoServiceLike {
    public rotation: IShopRotation | null = null;
    public wallets = new Map<string, { tixBalance: number }>();
    public userPurchaseCounts = new Map<string, Map<string, number>>(); // rotationId → (itemKey → count)
    public purchaseCalls: IPurchaseParams[] = [];
    public purchaseResult: IShopPurchase | null = null;
    public purchaseError: ShopPurchaseError | null = null;

    public getActiveShopRotationAsync(_now?: Date): Promise<IShopRotation | null> {
        return Promise.resolve(this.rotation);
    }

    public countUserPurchasesForRotationAsync(
        _userId: string,
        rotationId: string,
        rotationVersion: number
    ): Promise<Map<string, number>> {
        const key = `${rotationId}:${rotationVersion}`;
        return Promise.resolve(this.userPurchaseCounts.get(key) ?? new Map<string, number>());
    }

    public purchaseShopItemInTransactionAsync(params: IPurchaseParams): Promise<IShopPurchase | null> {
        this.purchaseCalls.push(params);
        if (this.purchaseError) {
            return Promise.reject(this.purchaseError);
        }
        return Promise.resolve(this.purchaseResult);
    }

    public getWalletAsync(userId: string): Promise<{ tixBalance: number } | null> {
        return Promise.resolve(this.wallets.get(userId) ?? null);
    }
}

function buildRotation(overrides: Partial<IShopRotation> = {}): IShopRotation {
    return {
        rotationId: 'rot-1',
        version: 1,
        isActive: true,
        startsAt: '2026-01-01T00:00:00.000Z',
        endsAt: '2099-01-01T00:00:00.000Z',
        segments: { featured: ['it-1'], standard: [], premium: ['it-2'] },
        items: [
            { itemKey: 'it-1', priceTix: 100, perUserLimit: 1, soldCount: 5 },
            { itemKey: 'it-2', priceTix: 1000, perUserLimit: 2, soldCount: 0 },
        ],
        createdAt: '2026-01-01',
        updatedAt: '2026-01-01',
        ...overrides,
    };
}

describe('ShopService', function () {
    let fake: FakeShopMongoService;

    beforeEach(function () {
        fake = new FakeShopMongoService();
        shopService._setMongoServiceForTesting(fake);
    });

    afterEach(function () {
        shopService._setMongoServiceForTesting(null);
    });

    // --- categorizeAffordability ---

    describe('categorizeAffordability (SS-AF)', function () {
        it('SS-AF-1: returns affordable when balance equals price', function () {
            expect(shopService.categorizeAffordability(100, 100)).toBe('affordable');
        });

        it('SS-AF-2: returns affordable when balance exceeds price', function () {
            expect(shopService.categorizeAffordability(100, 200)).toBe('affordable');
        });

        it('SS-AF-3: returns almostThere when deficit equals 25 percent of price', function () {
            // price=100, balance=75, deficit=25 = 25% of 100 → almostThere
            expect(shopService.categorizeAffordability(100, 75)).toBe('almostThere');
        });

        it('SS-AF-4: returns almostThere when deficit is less than 25 percent of price', function () {
            // price=100, balance=80, deficit=20 < 25 → almostThere
            expect(shopService.categorizeAffordability(100, 80)).toBe('almostThere');
        });

        it('SS-AF-5: returns premium when deficit exceeds 25 percent of price', function () {
            // price=100, balance=50, deficit=50 > 25 → premium
            expect(shopService.categorizeAffordability(100, 50)).toBe('premium');
        });

        it('SS-AF-6: returns affordable for free item (price=0) with empty balance', function () {
            expect(shopService.categorizeAffordability(0, 0)).toBe('affordable');
        });

        it('SS-AF-7: returns premium when balance is zero and price is positive', function () {
            expect(shopService.categorizeAffordability(100, 0)).toBe('premium');
        });
    });

    // --- getActiveRotationViewAsync ---

    describe('getActiveRotationViewAsync (SS-RV)', function () {
        it('SS-RV-1: returns null when no rotation is active', async function () {
            fake.rotation = null;
            const view = await shopService.getActiveRotationViewAsync('user-1');
            expect(view).toBeNull();
        });

        it('SS-RV-2: returns view with affordability + perUserRemaining for each item', async function () {
            fake.rotation = buildRotation();
            fake.wallets.set('user-1', { tixBalance: 150 });
            fake.userPurchaseCounts.set('rot-1:1', new Map([['it-1', 1]]));

            const view = await shopService.getActiveRotationViewAsync('user-1');
            if (!view) {
                fail('expected view');
                return;
            }

            expect(view.rotationId).toBe('rot-1');
            expect(view.version).toBe(1);
            expect(view.items.length).toBe(2);

            const it1 = view.items.find((i) => i.itemKey === 'it-1');
            const it2 = view.items.find((i) => i.itemKey === 'it-2');
            if (!it1 || !it2) {
                fail('expected both items');
                return;
            }

            // it-1: priceTix=100, balance=150 → affordable; perUserLimit=1, purchased=1, remaining=0
            expect(it1.priceTix).toBe(100);
            expect(it1.affordability).toBe('affordable');
            expect(it1.perUserPurchased).toBe(1);
            expect(it1.perUserRemaining).toBe(0);
            expect(it1.soldCount).toBe(5);

            // it-2: priceTix=1000, balance=150 → premium (deficit 850 > 25% of 1000); remaining=2
            expect(it2.priceTix).toBe(1000);
            expect(it2.affordability).toBe('premium');
            expect(it2.perUserPurchased).toBe(0);
            expect(it2.perUserRemaining).toBe(2);
        });

        it('SS-RV-3: with empty wallet, items above 0 Tix never resolve as affordable', async function () {
            fake.rotation = buildRotation();
            fake.wallets.set('user-1', { tixBalance: 0 });

            const view = await shopService.getActiveRotationViewAsync('user-1');
            if (!view) {
                fail('expected view');
                return;
            }

            for (const item of view.items) {
                if (item.priceTix > 0) {
                    expect(item.affordability).not.toBe('affordable');
                }
            }
        });

        it('SS-RV-4: missing wallet treated as zero balance', async function () {
            fake.rotation = buildRotation();
            // do not set fake.wallets.get('user-1')

            const view = await shopService.getActiveRotationViewAsync('user-1');
            if (!view) {
                fail('expected view');
                return;
            }
            const it1 = view.items.find((i) => i.itemKey === 'it-1');
            if (!it1) {
                fail('expected it-1');
                return;
            }
            // price=100, balance=0 → premium
            expect(it1.affordability).toBe('premium');
        });

        it('SS-RV-5: preserves segments from the underlying rotation', async function () {
            fake.rotation = buildRotation();
            fake.wallets.set('user-1', { tixBalance: 100 });

            const view = await shopService.getActiveRotationViewAsync('user-1');
            if (!view) {
                fail('expected view');
                return;
            }
            expect(view.segments.featured).toEqual(['it-1']);
            expect(view.segments.premium).toEqual(['it-2']);
        });
    });

    // --- purchaseAsync ---

    describe('purchaseAsync (SS-PR)', function () {
        it('SS-PR-1: calls purchaseShopItemInTransactionAsync with the active rotation id', async function () {
            fake.rotation = buildRotation();
            fake.purchaseResult = {
                userId: 'user-1',
                rotationId: 'rot-1',
                rotationVersion: 1,
                itemKey: 'it-1',
                priceTix: 100,
                dedupKey: 'shopPurchase:rot-1:v1:user-1:it-1',
                createdAt: '2026-01-01',
            };

            const result = await shopService.purchaseAsync('user-1', 'it-1', 100, 1);

            if (!result) {
                fail('expected result');
                return;
            }
            expect(result.userId).toBe('user-1');
            expect(fake.purchaseCalls.length).toBe(1);
            expect(fake.purchaseCalls[0].rotationId).toBe('rot-1');
            expect(fake.purchaseCalls[0].itemKey).toBe('it-1');
            expect(fake.purchaseCalls[0].expectedPriceTix).toBe(100);
            expect(fake.purchaseCalls[0].rotationVersion).toBe(1);
        });

        it('SS-PR-2: propagates ShopPurchaseError from the transactional primitive', async function () {
            fake.rotation = buildRotation();
            fake.purchaseError = new ShopPurchaseError('INSUFFICIENT_BALANCE', 'not enough tix');

            let thrown: unknown = null;
            try {
                await shopService.purchaseAsync('user-1', 'it-1', 100, 1);
            } catch (err) {
                thrown = err;
            }
            expect(thrown instanceof ShopPurchaseError).toBe(true);
            const e = thrown as ShopPurchaseError;
            expect(e.code).toBe('INSUFFICIENT_BALANCE');
        });

        it('SS-PR-3: throws NO_ACTIVE_ROTATION when no rotation is active', async function () {
            fake.rotation = null;

            let thrown: unknown = null;
            try {
                await shopService.purchaseAsync('user-1', 'it-1', 100, 1);
            } catch (err) {
                thrown = err;
            }
            expect(thrown instanceof ShopPurchaseError).toBe(true);
            const e = thrown as ShopPurchaseError;
            expect(e.code).toBe('NO_ACTIVE_ROTATION');
        });

        it('SS-PR-4: returns null when transactional primitive returns null (idempotent retry)', async function () {
            fake.rotation = buildRotation();
            fake.purchaseResult = null;

            const result = await shopService.purchaseAsync('user-1', 'it-1', 100, 1);
            expect(result).toBeNull();
        });

        it('SS-PR-5: throws NO_ACTIVE_ROTATION when rotationVersion does not match active rotation', async function () {
            fake.rotation = buildRotation({ version: 2 });

            let thrown: unknown = null;
            try {
                await shopService.purchaseAsync('user-1', 'it-1', 100, 1);
            } catch (err) {
                thrown = err;
            }
            expect(thrown instanceof ShopPurchaseError).toBe(true);
            const e = thrown as ShopPurchaseError;
            expect(e.code).toBe('NO_ACTIVE_ROTATION');
        });
    });
});
