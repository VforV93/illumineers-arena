/**
 * PickerService.spec.ts
 *
 * Server-composed picker view tests. Seeds catalogCache via
 * _replaceForTesting, injects fakes into inventoryService and pickerService.
 * Covers every status branch + sort order.
 */

import {
    pickerService,
    type IPickerGetSlotViewOptions,
    type IPickerMongoServiceLike,
} from '../../../server/cosmetics/PickerService';
import { inventoryService, type IMongoServiceLike } from '../../../server/cosmetics/InventoryService';
import { catalogCache } from '../../../server/cosmetics/CatalogCache';
import { Role } from '../../../server/utils/RoleUtils';
import type { ICatalogItem, Slot } from '../../../server/cosmetics/CatalogTypes';
import { CatalogItemRarity } from '../../../server/cosmetics/CatalogTypes';
import type { IInventoryGrant, IInventoryItem, IUserInventory } from '../../../server/cosmetics/InventoryTypes';
import type { IShopRotation } from '../../../server/cosmetics/ShopTypes';

class FakeInventoryMongo implements IMongoServiceLike {
    public inventories = new Map<string, IUserInventory>();
    public preferenceMirrorWrites: { userId: string; prefs: { avatar?: string; cardback?: string } }[] = [];

    public getInventoryAsync(userId: string): Promise<IUserInventory | null> {
        return Promise.resolve(this.inventories.get(userId) ?? null);
    }

    public grantInventoryItemInTransactionAsync(grant: Omit<IInventoryGrant, '_id'>): Promise<IInventoryItem | null> {
        const item: IInventoryItem = {
            itemKey: grant.itemKey,
            source: grant.source,
            grantedAt: grant.createdAt,
            context: grant.context,
            dedupKey: grant.dedupKey,
        };
        const existing = this.inventories.get(grant.userId);
        if (existing) {
            existing.items.push(item);
        }
        return Promise.resolve(item);
    }

    public equipItemAsync(_userId: string, _slot: Slot, _itemKey: string): Promise<void> {
        return Promise.resolve();
    }

    public updateUserPreferenceMirrorAsync(userId: string, prefs: { avatar?: string; cardback?: string }): Promise<void> {
        this.preferenceMirrorWrites.push({ userId, prefs });
        return Promise.resolve();
    }
}

class FakePickerMongo implements IPickerMongoServiceLike {
    public rotation: IShopRotation | null = null;
    public wallets = new Map<string, { tixBalance: number }>();
    public userPurchaseCounts = new Map<string, Map<string, number>>();

    public getActiveShopRotationAsync(): Promise<IShopRotation | null> {
        return Promise.resolve(this.rotation);
    }

    public countUserPurchasesForRotationAsync(
        _userId: string,
        rotationId: string,
        rotationVersion: number
    ): Promise<Map<string, number>> {
        const key = `${rotationId}:${rotationVersion}`;
        return Promise.resolve(this.userPurchaseCounts.get(key) ?? new Map());
    }

    public getWalletAsync(userId: string): Promise<{ tixBalance: number } | null> {
        return Promise.resolve(this.wallets.get(userId) ?? null);
    }
}

function makeItem(key: string, slot: Slot, overrides: Partial<ICatalogItem> = {}): ICatalogItem {
    return {
        key,
        slot,
        rarity: CatalogItemRarity.Common,
        tags: [],
        assets: { storageKey: `cdn/${key}.webp` },
        enabled: true,
        roleGrants: [Role.Common, Role.Legendary],
        displayOrder: 1,
        createdAt: '2026-01-01',
        ...overrides,
    };
}

function makeOwnedRow(itemKey: string, source: IInventoryItem['source'] = 'default'): IInventoryItem {
    return {
        itemKey,
        source,
        grantedAt: '2026-01-01',
        context: source === 'rolePerk' ? { role: Role.Legendary } : {},
        dedupKey: `${source}:user-1:${itemKey}`,
    };
}

function buildRotation(items: IShopRotation['items'] = [], rotationId = 'rot-1'): IShopRotation {
    return {
        rotationId,
        version: 1,
        isActive: true,
        startsAt: '2026-01-01T00:00:00.000Z',
        endsAt: '2099-01-01T00:00:00.000Z',
        segments: { featured: [], standard: [], premium: [] },
        items,
        createdAt: '2026-01-01',
        updatedAt: '2026-01-01',
    };
}

describe('PickerService.getSlotViewAsync', function () {
    let invFake: FakeInventoryMongo;
    let pickFake: FakePickerMongo;

    beforeEach(function () {
        invFake = new FakeInventoryMongo();
        pickFake = new FakePickerMongo();
        inventoryService._setMongoServiceForTesting(invFake);
        pickerService._setMongoServiceForTesting(pickFake);
    });

    afterEach(function () {
        inventoryService._setMongoServiceForTesting(null);
        pickerService._setMongoServiceForTesting(null);
        catalogCache._replaceForTesting([]);
    });

    it('PV-1: owned item is classified as owned', async function () {
        const item = makeItem('av-1', 'avatar');
        catalogCache._replaceForTesting([item]);
        invFake.inventories.set('user-1', {
            userId: 'user-1',
            items: [makeOwnedRow('av-1')],
            equipped: {},
            updatedAt: '2026-01-01',
        });

        const view = await pickerService.getSlotViewAsync('user-1', Role.Common, 'avatar');

        expect(view.slot).toBe('avatar');
        expect(view.items.length).toBe(1);
        const entry = view.items[0];
        if (!entry) {
            fail('expected entry');
            return;
        }
        expect(entry.status).toBe('owned');
        expect(entry.catalog.key).toBe('av-1');
    });

    it('PV-2: equipped owned item has equipped=true', async function () {
        const item = makeItem('av-1', 'avatar');
        catalogCache._replaceForTesting([item]);
        invFake.inventories.set('user-1', {
            userId: 'user-1',
            items: [makeOwnedRow('av-1')],
            equipped: { avatar: 'av-1' },
            updatedAt: '2026-01-01',
        });

        const view = await pickerService.getSlotViewAsync('user-1', Role.Common, 'avatar');
        const entry = view.items[0];
        if (!entry) {
            fail('expected entry');
            return;
        }
        expect(entry.status).toBe('owned');
        expect(entry.equipped).toBe(true);
    });

    it('PV-3: lockedByRole when user lacks required role', async function () {
        // Item only grants to Legendary, user is Common, and not in inventory.
        const item = makeItem('av-leg', 'avatar', { roleGrants: [Role.Legendary] });
        catalogCache._replaceForTesting([item]);
        invFake.inventories.set('user-1', {
            userId: 'user-1',
            items: [],
            equipped: {},
            updatedAt: '2026-01-01',
        });

        const view = await pickerService.getSlotViewAsync('user-1', Role.Common, 'avatar');
        const entry = view.items[0];
        if (!entry) {
            fail('expected entry');
            return;
        }
        expect(entry.status).toBe('lockedByRole');
        expect(entry.requiredRole).toBe(Role.Legendary);
        expect(entry.equipped).toBe(false);
    });

    it('PV-4: lockedByRole when owned-but-demoted (rolePerk item, user lacks role)', async function () {
        // Item grants to Legendary only; user has it via rolePerk but is now Common.
        const item = makeItem('av-leg', 'avatar', { roleGrants: [Role.Legendary] });
        catalogCache._replaceForTesting([item]);
        invFake.inventories.set('user-1', {
            userId: 'user-1',
            items: [makeOwnedRow('av-leg', 'rolePerk')],
            equipped: { avatar: 'av-leg' },
            updatedAt: '2026-01-01',
        });

        const view = await pickerService.getSlotViewAsync('user-1', Role.Common, 'avatar');
        const entry = view.items[0];
        if (!entry) {
            fail('expected entry');
            return;
        }
        expect(entry.status).toBe('lockedByRole');
        // equipped flag preserved even though locked
        expect(entry.equipped).toBe(true);
    });

    it('PV-5: lockedByShop when item is in active rotation and user lacks it', async function () {
        const item = makeItem('av-shop', 'avatar', { roleGrants: [Role.Common] });
        catalogCache._replaceForTesting([item]);
        invFake.inventories.set('user-1', {
            userId: 'user-1',
            items: [],
            equipped: {},
            updatedAt: '2026-01-01',
        });
        pickFake.rotation = buildRotation([
            { itemKey: 'av-shop', priceTix: 100, perUserLimit: 1, soldCount: 0 },
        ]);
        pickFake.wallets.set('user-1', { tixBalance: 0 });

        const view = await pickerService.getSlotViewAsync('user-1', Role.Common, 'avatar');
        const entry = view.items[0];
        if (!entry) {
            fail('expected entry');
            return;
        }
        expect(entry.status).toBe('lockedByShop');
        if (!entry.shopOffer) {
            fail('expected shopOffer');
            return;
        }
        expect(entry.shopOffer.priceTix).toBe(100);
        expect(entry.shopOffer.affordability).toBe('premium');
        expect(entry.shopOffer.rotationId).toBe('rot-1');
        expect(entry.shopOffer.rotationVersion).toBe(1);
    });

    it('PV-6: shop offer affordability tracks wallet balance (affordable)', async function () {
        const item = makeItem('av-shop', 'avatar', { roleGrants: [Role.Common] });
        catalogCache._replaceForTesting([item]);
        invFake.inventories.set('user-1', {
            userId: 'user-1',
            items: [],
            equipped: {},
            updatedAt: '2026-01-01',
        });
        pickFake.rotation = buildRotation([
            { itemKey: 'av-shop', priceTix: 100, perUserLimit: 1, soldCount: 0 },
        ]);
        pickFake.wallets.set('user-1', { tixBalance: 200 });

        const view = await pickerService.getSlotViewAsync('user-1', Role.Common, 'avatar');
        const entry = view.items[0];
        if (!entry) {
            fail('expected entry');
            return;
        }
        expect(entry.status).toBe('lockedByShop');
        if (!entry.shopOffer) {
            fail('expected shopOffer');
            return;
        }
        expect(entry.shopOffer.affordability).toBe('affordable');
    });

    it('PV-7: shop offer perUserRemaining accounts for prior purchases', async function () {
        const item = makeItem('av-shop', 'avatar', { roleGrants: [Role.Common] });
        catalogCache._replaceForTesting([item]);
        invFake.inventories.set('user-1', {
            userId: 'user-1',
            items: [],
            equipped: {},
            updatedAt: '2026-01-01',
        });
        pickFake.rotation = buildRotation([
            { itemKey: 'av-shop', priceTix: 100, perUserLimit: 2, soldCount: 0 },
        ]);
        pickFake.wallets.set('user-1', { tixBalance: 0 });
        // user already purchased once
        const counts = new Map<string, number>();
        counts.set('av-shop', 1);
        pickFake.userPurchaseCounts.set('rot-1:1', counts);

        const view = await pickerService.getSlotViewAsync('user-1', Role.Common, 'avatar');
        const entry = view.items[0];
        if (!entry) {
            fail('expected entry');
            return;
        }
        expect(entry.status).toBe('lockedByShop');
        if (!entry.shopOffer) {
            fail('expected shopOffer');
            return;
        }
        expect(entry.shopOffer.perUserRemaining).toBe(1);
    });

    it('PV-8: lockedByAchievement when item has achievement: tag', async function () {
        const item = makeItem('av-ach', 'avatar', { roleGrants: [Role.Common], tags: ['achievement:first-win'] });
        catalogCache._replaceForTesting([item]);
        invFake.inventories.set('user-1', {
            userId: 'user-1',
            items: [],
            equipped: {},
            updatedAt: '2026-01-01',
        });

        const view = await pickerService.getSlotViewAsync('user-1', Role.Common, 'avatar');
        const entry = view.items[0];
        if (!entry) {
            fail('expected entry');
            return;
        }
        expect(entry.status).toBe('lockedByAchievement');
        expect(entry.achievementId).toBe('first-win');
        expect(entry.equipped).toBe(false);
    });

    it('PV-9: items with no inventory and no roleGrants are omitted from the view', async function () {
        const item = makeItem('av-rew', 'avatar', { roleGrants: [], tags: [] });
        catalogCache._replaceForTesting([item]);
        invFake.inventories.set('user-1', {
            userId: 'user-1',
            items: [],
            equipped: {},
            updatedAt: '2026-01-01',
        });
        pickFake.rotation = null;

        const view = await pickerService.getSlotViewAsync('user-1', Role.Common, 'avatar');
        expect(view.items.length).toBe(0);
    });

    it('PV-9b: lockedByReward when role-gated item matches no other branch', async function () {
        const item = makeItem('av-rew', 'avatar', { roleGrants: [Role.Common], tags: [] });
        catalogCache._replaceForTesting([item]);
        invFake.inventories.set('user-1', {
            userId: 'user-1',
            items: [],
            equipped: {},
            updatedAt: '2026-01-01',
        });
        pickFake.rotation = null;

        const view = await pickerService.getSlotViewAsync('user-1', Role.Common, 'avatar');
        const entry = view.items[0];
        if (!entry) {
            fail('expected entry');
            return;
        }
        expect(entry.status).toBe('lockedByReward');
        expect(entry.rewardSource).toBe('weeklyReward');
        expect(entry.equipped).toBe(false);
    });

    it('PV-10: disabled items are filtered out', async function () {
        const item1 = makeItem('av-enabled', 'avatar', { enabled: true });
        const item2 = makeItem('av-disabled', 'avatar', { enabled: false });
        catalogCache._replaceForTesting([item1, item2]);
        invFake.inventories.set('user-1', {
            userId: 'user-1',
            items: [],
            equipped: {},
            updatedAt: '2026-01-01',
        });

        const view = await pickerService.getSlotViewAsync('user-1', Role.Common, 'avatar');
        expect(view.items.length).toBe(1);
        if (!view.items[0]) {
            fail('expected entry');
            return;
        }
        expect(view.items[0].catalog.key).toBe('av-enabled');
    });

    it('PV-11: by default owned items order by displayOrder, not equipped-first', async function () {
        // A: lower displayOrder, not equipped; B: equipped but higher displayOrder — default lists A then B
        const itemA = makeItem('av-a', 'avatar', { displayOrder: 1 });
        const itemB = makeItem('av-b', 'avatar', { displayOrder: 5 });
        const itemC = makeItem('av-c', 'avatar', { roleGrants: [], tags: [], displayOrder: 10 });
        catalogCache._replaceForTesting([itemA, itemB, itemC]);
        invFake.inventories.set('user-1', {
            userId: 'user-1',
            items: [makeOwnedRow('av-a'), makeOwnedRow('av-b')],
            equipped: { avatar: 'av-b' },
            updatedAt: '2026-01-01',
        });
        pickFake.rotation = null;

        const view = await pickerService.getSlotViewAsync('user-1', Role.Common, 'avatar');
        expect(view.items.length).toBe(2);
        const [first, second] = view.items;
        if (!first || !second) {
            fail('expected two entries');
            return;
        }
        expect(first.catalog.key).toBe('av-a');
        expect(first.equipped).toBe(false);
        expect(second.catalog.key).toBe('av-b');
        expect(second.equipped).toBe(true);
    });

    it('PV-11b: sortEquippedOwnedFirst pins equipped owned before other owned', async function () {
        const itemA = makeItem('av-a', 'avatar', { displayOrder: 1 });
        const itemB = makeItem('av-b', 'avatar', { displayOrder: 5 });
        const itemC = makeItem('av-c', 'avatar', { roleGrants: [], tags: [], displayOrder: 10 });
        catalogCache._replaceForTesting([itemA, itemB, itemC]);
        invFake.inventories.set('user-1', {
            userId: 'user-1',
            items: [makeOwnedRow('av-a'), makeOwnedRow('av-b')],
            equipped: { avatar: 'av-b' },
            updatedAt: '2026-01-01',
        });
        pickFake.rotation = null;

        const opts: IPickerGetSlotViewOptions = { sortEquippedOwnedFirst: true };
        const view = await pickerService.getSlotViewAsync('user-1', Role.Common, 'avatar', opts);
        expect(view.items.length).toBe(2);
        const [first, second] = view.items;
        if (!first || !second) {
            fail('expected two entries');
            return;
        }
        expect(first.catalog.key).toBe('av-b');
        expect(first.equipped).toBe(true);
        expect(second.catalog.key).toBe('av-a');
        expect(second.status).toBe('owned');
    });

    it('PV-12: tie-broken by displayOrder asc among items with same status', async function () {
        const item1 = makeItem('av-high', 'avatar', {
            roleGrants: [Role.Common],
            tags: [],
            displayOrder: 5,
            createdAt: '2026-01-01',
        });
        const item2 = makeItem('av-low', 'avatar', {
            roleGrants: [Role.Common],
            tags: [],
            displayOrder: 1,
            createdAt: '2026-01-01',
        });
        catalogCache._replaceForTesting([item1, item2]);
        invFake.inventories.set('user-1', {
            userId: 'user-1',
            items: [],
            equipped: {},
            updatedAt: '2026-01-01',
        });
        pickFake.rotation = null;

        const view = await pickerService.getSlotViewAsync('user-1', Role.Common, 'avatar');
        expect(view.items.length).toBe(2);
        const [first, second] = view.items;
        if (!first || !second) {
            fail('expected two entries');
            return;
        }
        expect(first.catalog.key).toBe('av-low');
        expect(second.catalog.key).toBe('av-high');
    });
});
