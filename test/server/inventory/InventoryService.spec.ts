/**
 * InventoryService.spec.ts
 *
 * Unit tests for InventoryService. Uses catalogCache._replaceForTesting to
 * seed the in-memory catalog and a FakeMongoService injected via
 * inventoryService._setMongoServiceForTesting. No live MongoDB required.
 *
 * Test groups:
 *   canEquip              IS-CE-1 … IS-CE-5
 *   grantAsync            IS-G-1  … IS-G-3
 *   listAsync             IS-LA-1 … IS-LA-4
 *   equipAsync            IS-E-1  … IS-E-8
 *   resolveEquipped       IS-R-1  … IS-R-6
 *   seedDefaults          IS-SD-1 … IS-SD-2
 */

import { catalogCache } from '../../../server/cosmetics/CatalogCache';
import type { ICatalogItem } from '../../../server/cosmetics/CatalogTypes';
import { CatalogItemRarity } from '../../../server/cosmetics/CatalogTypes';
import {
    inventoryService,
    InventoryEquipError,
    type IMongoServiceLike,
    type IGrantParams,
} from '../../../server/cosmetics/InventoryService';
import type { IInventoryGrant, IInventoryItem, IUserInventory } from '../../../server/cosmetics/InventoryTypes';
import type { Slot } from '../../../server/cosmetics/CatalogTypes';
import { Role } from '../../../server/utils/RoleUtils';

// ---------------------------------------------------------------------------
// FakeMongoService
// ---------------------------------------------------------------------------

class FakeMongoService implements IMongoServiceLike {
    public inventories = new Map<string, IUserInventory>();
    public grantCalls: Omit<IInventoryGrant, '_id'>[] = [];
    public equipCalls: { userId: string; slot: Slot; itemKey: string }[] = [];
    public dedupKeysSeen = new Set<string>();

    public getInventoryAsync(userId: string): Promise<IUserInventory | null> {
        return Promise.resolve(this.inventories.get(userId) ?? null);
    }

    public grantInventoryItemInTransactionAsync(
        grant: Omit<IInventoryGrant, '_id'>
    ): Promise<IInventoryItem | null> {
        this.grantCalls.push(grant);
        if (this.dedupKeysSeen.has(grant.dedupKey)) {
            return Promise.resolve(null);
        }
        this.dedupKeysSeen.add(grant.dedupKey);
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
            existing.updatedAt = grant.createdAt;
        } else {
            this.inventories.set(grant.userId, {
                userId: grant.userId,
                items: [item],
                equipped: {},
                updatedAt: grant.createdAt,
            });
        }
        return Promise.resolve(item);
    }

    public equipItemAsync(userId: string, slot: Slot, itemKey: string): Promise<void> {
        this.equipCalls.push({ userId, slot, itemKey });
        const inv = this.inventories.get(userId);
        if (inv) {
            inv.equipped[slot] = itemKey;
        }
        return Promise.resolve();
    }

}

// ---------------------------------------------------------------------------
// Catalog item factory
// ---------------------------------------------------------------------------

function makeCatalogItem(overrides: Partial<ICatalogItem> = {}): ICatalogItem {
    return {
        key: 'avatar.common.115_tfc',
        slot: 'avatar',
        rarity: CatalogItemRarity.Common,
        tags: [],
        assets: { storageKey: 'avatars/common-001.png' },
        enabled: true,
        roleGrants: [Role.Common],
        displayOrder: 1,
        createdAt: '2026-01-01T00:00:00.000Z',
        ...overrides,
    };
}

function makeInventory(
    userId: string,
    items: IInventoryItem[],
    equipped: Partial<Record<Slot, string>> = {}
): IUserInventory {
    return {
        userId,
        items,
        equipped,
        updatedAt: '2026-01-01T00:00:00.000Z',
    };
}

function makeItem(overrides: Partial<IInventoryItem> = {}): IInventoryItem {
    return {
        itemKey: 'avatar.common.115_tfc',
        source: 'rolePerk',
        grantedAt: '2026-01-01T00:00:00.000Z',
        context: { role: Role.Common },
        dedupKey: 'rolePerk:Common:user-1:avatar.common.115_tfc',
        ...overrides,
    };
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function clearCatalog(): void {
    catalogCache._replaceForTesting([]);
}

// ---------------------------------------------------------------------------
// canEquip
// ---------------------------------------------------------------------------

describe('InventoryService.canEquip', function () {
    let mongo: FakeMongoService;

    beforeEach(function () {
        mongo = new FakeMongoService();
        inventoryService._setMongoServiceForTesting(mongo);
    });

    afterEach(function () {
        inventoryService._setMongoServiceForTesting(null);
        clearCatalog();
    });

    it('IS-CE-1: source=default returns true even with no role match', function () {
        const item = makeItem({ source: 'default', dedupKey: 'default:user-1:avatar.common.115_tfc' });
        const result = inventoryService.canEquip(item, { id: 'user-1', role: Role.Common });
        expect(result).toBe(true);
    });

    it('IS-CE-2: source=rolePerk + catalog has user role in roleGrants → true', function () {
        catalogCache._replaceForTesting([
            makeCatalogItem({ key: 'avatar.common.115_tfc', roleGrants: [Role.Common], enabled: true }),
        ]);
        const item = makeItem({ source: 'rolePerk' });
        const result = inventoryService.canEquip(item, { id: 'user-1', role: Role.Common });
        expect(result).toBe(true);
    });

    it('IS-CE-3: source=rolePerk + catalog roleGrants does NOT include user role → false', function () {
        catalogCache._replaceForTesting([
            makeCatalogItem({ key: 'avatar.common.115_tfc', roleGrants: [Role.Legendary], enabled: true }),
        ]);
        const item = makeItem({ source: 'rolePerk' });
        const result = inventoryService.canEquip(item, { id: 'user-1', role: Role.Common });
        expect(result).toBe(false);
    });

    it('IS-CE-4: source=rolePerk + catalog item disabled → false', function () {
        catalogCache._replaceForTesting([
            makeCatalogItem({ key: 'avatar.common.115_tfc', roleGrants: [Role.Common], enabled: false }),
        ]);
        const item = makeItem({ source: 'rolePerk' });
        const result = inventoryService.canEquip(item, { id: 'user-1', role: Role.Common });
        expect(result).toBe(false);
    });

    it('IS-CE-5: source=rolePerk + catalog item missing entirely → false', function () {
        catalogCache._replaceForTesting([]);
        const item = makeItem({ source: 'rolePerk' });
        const result = inventoryService.canEquip(item, { id: 'user-1', role: Role.Common });
        expect(result).toBe(false);
    });
});

// ---------------------------------------------------------------------------
// grantAsync
// ---------------------------------------------------------------------------

describe('InventoryService.grantAsync', function () {
    let mongo: FakeMongoService;

    beforeEach(function () {
        mongo = new FakeMongoService();
        inventoryService._setMongoServiceForTesting(mongo);
    });

    afterEach(function () {
        inventoryService._setMongoServiceForTesting(null);
        clearCatalog();
    });

    it('IS-G-1: first call returns the item; second call with same dedupKey returns null', async function () {
        const params: IGrantParams = {
            userId: 'user-1',
            itemKey: 'avatar.common.115_tfc',
            source: 'default',
            context: {},
            dedupKey: 'default:user-1:avatar.common.115_tfc',
        };

        const first = await inventoryService.grantAsync(params);
        const second = await inventoryService.grantAsync(params);

        if (!first) {
            fail('Expected first to be non-null');
            return;
        }
        expect(first.itemKey).toBe('avatar.common.115_tfc');
        expect(second).toBeNull();
    });

    it('IS-G-2: grant context is preserved into the underlying call', async function () {
        const params: IGrantParams = {
            userId: 'user-1',
            itemKey: 'avatar.common.115_tfc',
            source: 'weeklyReward',
            context: { weekId: 'week-42' },
            dedupKey: 'weeklyReward:week-42:user-1:avatar.common.115_tfc',
        };

        await inventoryService.grantAsync(params);

        expect(mongo.grantCalls.length).toBe(1);
        const call = mongo.grantCalls[0];
        if (!call) {
            fail('Expected one grant call');
            return;
        }
        expect(call.context.weekId).toBe('week-42');
        expect(call.source).toBe('weeklyReward');
    });

    it('IS-G-3: source=rolePerk throws and does not call DB', async function () {
        const params: IGrantParams = {
            userId: 'user-1',
            itemKey: 'avatar.common.115_tfc',
            source: 'rolePerk',
            context: { role: Role.Common },
            dedupKey: 'rolePerk:Common:user-1:avatar.common.115_tfc',
        };

        let thrown: Error | null = null;
        try {
            await inventoryService.grantAsync(params);
        } catch (err) {
            if (err instanceof Error) {
                thrown = err;
            }
        }

        if (!thrown) {
            fail('Expected grantAsync to throw for source=rolePerk');
            return;
        }
        expect(thrown.message).toContain('rolePerk');
        // No DB write should have occurred
        expect(mongo.grantCalls.length).toBe(0);
    });
});

// ---------------------------------------------------------------------------
// listAsync
// ---------------------------------------------------------------------------

describe('InventoryService.listAsync', function () {
    let mongo: FakeMongoService;

    beforeEach(function () {
        mongo = new FakeMongoService();
        inventoryService._setMongoServiceForTesting(mongo);
    });

    afterEach(function () {
        inventoryService._setMongoServiceForTesting(null);
        clearCatalog();
    });

    it('IS-LA-1: Legendary role → virtual role-perk items appear in returned list, no DB grant', async function () {
        catalogCache._replaceForTesting([
            makeCatalogItem({ key: 'avatar.legendary.001', slot: 'avatar', roleGrants: [Role.Legendary] }),
            makeCatalogItem({ key: 'cardback.legendary.001', slot: 'cardback', roleGrants: [Role.Legendary] }),
        ]);
        mongo.inventories.set('user-1', makeInventory('user-1', []));

        const result = await inventoryService.listAsync('user-1', Role.Legendary);

        // Two virtual items should appear
        expect(result.items.length).toBe(2);
        const sources = result.items.map((it) => it.source);
        expect(sources.every((s) => s === 'rolePerk')).toBe(true);

        // No DB writes
        expect(mongo.grantCalls.length).toBe(0);
    });

    it('IS-LA-2: Common role → no Legendary-only virtual items', async function () {
        catalogCache._replaceForTesting([
            makeCatalogItem({ key: 'avatar.legendary.001', slot: 'avatar', roleGrants: [Role.Legendary] }),
            makeCatalogItem({ key: 'avatar.common.115_tfc', slot: 'avatar', roleGrants: [Role.Common] }),
        ]);
        mongo.inventories.set('user-1', makeInventory('user-1', []));

        const result = await inventoryService.listAsync('user-1', Role.Common);

        // Only Common item should be virtual
        expect(result.items.length).toBe(1);
        expect(result.items[0]?.itemKey).toBe('avatar.common.115_tfc');
    });

    it('IS-LA-3: item already in persistent inventory → not duplicated as virtual row', async function () {
        catalogCache._replaceForTesting([
            makeCatalogItem({ key: 'avatar.common.115_tfc', slot: 'avatar', roleGrants: [Role.Common] }),
        ]);
        // Persistent item already exists (e.g. purchased)
        mongo.inventories.set('user-1', makeInventory('user-1', [
            makeItem({ itemKey: 'avatar.common.115_tfc', source: 'shopPurchase', dedupKey: 'shop:x' }),
        ]));

        const result = await inventoryService.listAsync('user-1', Role.Common);

        // Only the persistent row — not duplicated
        expect(result.items.length).toBe(1);
        expect(result.items[0]?.source).toBe('shopPurchase');
    });

    it('IS-LA-4: virtual perk items carry source=rolePerk and correct role context', async function () {
        catalogCache._replaceForTesting([
            makeCatalogItem({ key: 'avatar.legendary.001', slot: 'avatar', roleGrants: [Role.Legendary] }),
        ]);
        mongo.inventories.set('user-1', makeInventory('user-1', []));

        const result = await inventoryService.listAsync('user-1', Role.Legendary);

        const perkItem = result.items[0];
        if (!perkItem) {
            fail('Expected one item');
            return;
        }
        expect(perkItem.source).toBe('rolePerk');
        expect(perkItem.context.role).toBe(Role.Legendary);
        expect(perkItem.dedupKey).toBe('');
    });
});

// ---------------------------------------------------------------------------
// equipAsync
// ---------------------------------------------------------------------------

describe('InventoryService.equipAsync', function () {
    let mongo: FakeMongoService;

    beforeEach(function () {
        mongo = new FakeMongoService();
        inventoryService._setMongoServiceForTesting(mongo);
    });

    afterEach(function () {
        inventoryService._setMongoServiceForTesting(null);
        clearCatalog();
    });

    it('IS-E-1: happy path with persistent owned item — calls equipItemAsync and returns itemKey + storageKey', async function () {
        catalogCache._replaceForTesting([
            makeCatalogItem({ key: 'avatar.common.115_tfc', slot: 'avatar', enabled: true, roleGrants: [Role.Common], assets: { storageKey: 'avatars/common-001.png' } }),
        ]);
        mongo.inventories.set('user-1', makeInventory('user-1', [
            makeItem({ itemKey: 'avatar.common.115_tfc', source: 'default', dedupKey: 'default:user-1:avatar.common.115_tfc' }),
        ]));

        const result = await inventoryService.equipAsync({ id: 'user-1', role: Role.Common }, 'avatar', 'avatar.common.115_tfc');

        expect(mongo.equipCalls.length).toBe(1);
        if (!mongo.equipCalls[0]) {
            fail('Expected one equip call');
            return;
        }
        expect(mongo.equipCalls[0].userId).toBe('user-1');
        expect(mongo.equipCalls[0].slot).toBe('avatar');
        expect(mongo.equipCalls[0].itemKey).toBe('avatar.common.115_tfc');
        expect(result.itemKey).toBe('avatar.common.115_tfc');
        expect(result.storageKey).toBe('avatars/common-001.png');
    });

    it('IS-E-2: throws CATALOG_MISSING when item not in catalog', async function () {
        catalogCache._replaceForTesting([]);
        mongo.inventories.set('user-1', makeInventory('user-1', []));

        let thrown: InventoryEquipError | null = null;
        try {
            await inventoryService.equipAsync({ id: 'user-1', role: Role.Common }, 'avatar', 'avatar.common.115_tfc');
        } catch (err) {
            if (err instanceof InventoryEquipError) {
                thrown = err;
            }
        }
        if (!thrown) {
            fail('Expected InventoryEquipError to be thrown');
            return;
        }
        expect(thrown.code).toBe('CATALOG_MISSING');
    });

    it('IS-E-3: throws CATALOG_DISABLED when item disabled', async function () {
        catalogCache._replaceForTesting([
            makeCatalogItem({ key: 'avatar.common.115_tfc', slot: 'avatar', enabled: false }),
        ]);
        mongo.inventories.set('user-1', makeInventory('user-1', [
            makeItem({ itemKey: 'avatar.common.115_tfc', source: 'default', dedupKey: 'default:x' }),
        ]));

        let thrown: InventoryEquipError | null = null;
        try {
            await inventoryService.equipAsync({ id: 'user-1', role: Role.Common }, 'avatar', 'avatar.common.115_tfc');
        } catch (err) {
            if (err instanceof InventoryEquipError) {
                thrown = err;
            }
        }
        if (!thrown) {
            fail('Expected InventoryEquipError to be thrown');
            return;
        }
        expect(thrown.code).toBe('CATALOG_DISABLED');
    });

    it('IS-E-4: throws SLOT_MISMATCH when slot wrong', async function () {
        catalogCache._replaceForTesting([
            makeCatalogItem({ key: 'avatar.common.115_tfc', slot: 'avatar', enabled: true }),
        ]);
        mongo.inventories.set('user-1', makeInventory('user-1', [
            makeItem({ itemKey: 'avatar.common.115_tfc', source: 'default', dedupKey: 'default:x' }),
        ]));

        let thrown: InventoryEquipError | null = null;
        try {
            // Try to equip in 'cardback' slot but item is for 'avatar'
            await inventoryService.equipAsync({ id: 'user-1', role: Role.Common }, 'cardback', 'avatar.common.115_tfc');
        } catch (err) {
            if (err instanceof InventoryEquipError) {
                thrown = err;
            }
        }
        if (!thrown) {
            fail('Expected InventoryEquipError to be thrown');
            return;
        }
        expect(thrown.code).toBe('SLOT_MISMATCH');
    });

    it('IS-E-5: equips virtual role-perk item — user role matches roleGrants, no persistent row needed; returns storageKey', async function () {
        catalogCache._replaceForTesting([
            makeCatalogItem({ key: 'avatar.common.115_tfc', slot: 'avatar', enabled: true, roleGrants: [Role.Common], assets: { storageKey: 'avatars/common-001.png' } }),
        ]);
        // User has inventory but no persistent items
        mongo.inventories.set('user-1', makeInventory('user-1', []));

        // Should succeed — virtual role-perk entitlement
        const result = await inventoryService.equipAsync({ id: 'user-1', role: Role.Common }, 'avatar', 'avatar.common.115_tfc');

        expect(mongo.equipCalls.length).toBe(1);
        expect(mongo.equipCalls[0]?.itemKey).toBe('avatar.common.115_tfc');
        expect(result.itemKey).toBe('avatar.common.115_tfc');
        expect(result.storageKey).toBe('avatars/common-001.png');
    });

    it('IS-E-6: throws NOT_OWNED when item has no roleGrants and user has no persistent row', async function () {
        catalogCache._replaceForTesting([
            // Item has no roleGrants — cannot be granted as virtual perk
            makeCatalogItem({ key: 'avatar.common.115_tfc', slot: 'avatar', enabled: true, roleGrants: undefined }),
        ]);
        mongo.inventories.set('user-1', makeInventory('user-1', []));

        let thrown: InventoryEquipError | null = null;
        try {
            await inventoryService.equipAsync({ id: 'user-1', role: Role.Common }, 'avatar', 'avatar.common.115_tfc');
        } catch (err) {
            if (err instanceof InventoryEquipError) {
                thrown = err;
            }
        }
        if (!thrown) {
            fail('Expected InventoryEquipError to be thrown');
            return;
        }
        expect(thrown.code).toBe('NOT_OWNED');
    });

    it('IS-E-7: throws ROLE_LOCKED when only persistent row is rolePerk and user role no longer in catalog roleGrants', async function () {
        // Item now only grants to Legendary, not Common
        catalogCache._replaceForTesting([
            makeCatalogItem({ key: 'avatar.common.115_tfc', slot: 'avatar', enabled: true, roleGrants: [Role.Legendary] }),
        ]);
        // Legacy rolePerk row in DB from when user was Legendary, now demoted to Common
        mongo.inventories.set('user-1', makeInventory('user-1', [
            makeItem({ itemKey: 'avatar.common.115_tfc', source: 'rolePerk' }),
        ]));

        let thrown: InventoryEquipError | null = null;
        try {
            await inventoryService.equipAsync({ id: 'user-1', role: Role.Common }, 'avatar', 'avatar.common.115_tfc');
        } catch (err) {
            if (err instanceof InventoryEquipError) {
                thrown = err;
            }
        }
        if (!thrown) {
            fail('Expected InventoryEquipError to be thrown');
            return;
        }
        expect(thrown.code).toBe('ROLE_LOCKED');
    });

    it('IS-E-8: multi-source happy path — owns rolePerk (locked) AND shopPurchase (unlocked); equips successfully', async function () {
        // Item only grants to Legendary now (rolePerk locked for Common)
        catalogCache._replaceForTesting([
            makeCatalogItem({ key: 'avatar.common.115_tfc', slot: 'avatar', enabled: true, roleGrants: [Role.Legendary] }),
        ]);
        // User owns the item both as a locked rolePerk and an unlocked shopPurchase
        mongo.inventories.set('user-1', makeInventory('user-1', [
            makeItem({ itemKey: 'avatar.common.115_tfc', source: 'rolePerk', dedupKey: 'rolePerk:Legendary:user-1:avatar.common.115_tfc' }),
            makeItem({ itemKey: 'avatar.common.115_tfc', source: 'shopPurchase', dedupKey: 'shopPurchase:user-1:avatar.common.115_tfc' }),
        ]));

        // Should NOT throw because shopPurchase row is equippable regardless of role
        await inventoryService.equipAsync({ id: 'user-1', role: Role.Common }, 'avatar', 'avatar.common.115_tfc');

        expect(mongo.equipCalls.length).toBe(1);
    });
});

// ---------------------------------------------------------------------------
// resolveEquippedAsync
// ---------------------------------------------------------------------------

describe('InventoryService.resolveEquippedAsync', function () {
    let mongo: FakeMongoService;

    beforeEach(function () {
        mongo = new FakeMongoService();
        inventoryService._setMongoServiceForTesting(mongo);
    });

    afterEach(function () {
        inventoryService._setMongoServiceForTesting(null);
        clearCatalog();
    });

    it('IS-R-1: equipped slot with persistent owned + equippable item → returns {itemKey, storageKey}', async function () {
        catalogCache._replaceForTesting([
            makeCatalogItem({
                key: 'avatar.common.115_tfc',
                slot: 'avatar',
                enabled: true,
                roleGrants: [Role.Common],
                assets: { storageKey: 'avatars/common-001.png' },
            }),
        ]);
        mongo.inventories.set('user-1', makeInventory(
            'user-1',
            [makeItem({ itemKey: 'avatar.common.115_tfc', source: 'default', dedupKey: 'default:x' })],
            { avatar: 'avatar.common.115_tfc' }
        ));

        const result = await inventoryService.resolveEquippedAsync('user-1', Role.Common, 'avatar');

        if (!result) {
            fail('Expected result to be defined');
            return;
        }
        expect(result.itemKey).toBe('avatar.common.115_tfc');
        expect(result.storageKey).toBe('avatars/common-001.png');
    });

    it('IS-R-2: equipped slot empty → returns fallback (firstEquippable)', async function () {
        catalogCache._replaceForTesting([
            makeCatalogItem({
                key: 'avatar.common.115_tfc',
                slot: 'avatar',
                enabled: true,
                roleGrants: [Role.Common],
                assets: { storageKey: 'avatars/common-001.png' },
                displayOrder: 1,
            }),
        ]);
        // User has inventory but nothing equipped
        mongo.inventories.set('user-1', makeInventory('user-1', [], {}));

        const result = await inventoryService.resolveEquippedAsync('user-1', Role.Common, 'avatar');

        if (!result) {
            fail('Expected result to be defined');
            return;
        }
        expect(result.itemKey).toBe('avatar.common.115_tfc');
        expect(result.storageKey).toBe('avatars/common-001.png');
    });

    it('IS-R-3: equipped item disabled → returns fallback', async function () {
        catalogCache._replaceForTesting([
            makeCatalogItem({
                key: 'avatar.rare.001',
                slot: 'avatar',
                enabled: false, // disabled
                roleGrants: [Role.Common],
                assets: { storageKey: 'avatars/rare-001.png' },
                displayOrder: 1,
            }),
            makeCatalogItem({
                key: 'avatar.common.115_tfc',
                slot: 'avatar',
                enabled: true,
                roleGrants: [Role.Common],
                assets: { storageKey: 'avatars/common-001.png' },
                displayOrder: 2,
            }),
        ]);
        mongo.inventories.set('user-1', makeInventory(
            'user-1',
            [makeItem({ itemKey: 'avatar.rare.001', source: 'default', dedupKey: 'default:x' })],
            { avatar: 'avatar.rare.001' }
        ));

        const result = await inventoryService.resolveEquippedAsync('user-1', Role.Common, 'avatar');

        // Should fall back to the enabled common avatar
        if (!result) {
            fail('Expected result to be defined');
            return;
        }
        expect(result.itemKey).toBe('avatar.common.115_tfc');
    });

    it('IS-R-4: equipped Legendary-only item, user demoted to Common → returns fallback', async function () {
        catalogCache._replaceForTesting([
            makeCatalogItem({
                key: 'avatar.legendary.001',
                slot: 'avatar',
                enabled: true,
                roleGrants: [Role.Legendary], // user is now Common — no virtual perk access
                assets: { storageKey: 'avatars/legendary-001.png' },
                displayOrder: 1,
            }),
            makeCatalogItem({
                key: 'avatar.common.115_tfc',
                slot: 'avatar',
                enabled: true,
                roleGrants: [Role.Common],
                assets: { storageKey: 'avatars/common-001.png' },
                displayOrder: 2,
            }),
        ]);
        // Equipped key is legendary; no persistent rows at all (virtual-only world)
        mongo.inventories.set('user-1', makeInventory(
            'user-1',
            [],
            { avatar: 'avatar.legendary.001' }
        ));

        const result = await inventoryService.resolveEquippedAsync('user-1', Role.Common, 'avatar');

        if (!result) {
            fail('Expected result to be defined');
            return;
        }
        // Falls back to first equippable for Common
        expect(result.itemKey).toBe('avatar.common.115_tfc');
    });

    it('IS-R-5: equipped Legendary item, user re-promoted to Legendary → returns that item (virtual perk access)', async function () {
        catalogCache._replaceForTesting([
            makeCatalogItem({
                key: 'avatar.legendary.001',
                slot: 'avatar',
                enabled: true,
                roleGrants: [Role.Legendary],
                assets: { storageKey: 'avatars/legendary-001.png' },
                displayOrder: 1,
            }),
        ]);
        // Equipped key is legendary; user is now Legendary again
        mongo.inventories.set('user-1', makeInventory(
            'user-1',
            [],
            { avatar: 'avatar.legendary.001' }
        ));

        const result = await inventoryService.resolveEquippedAsync('user-1', Role.Legendary, 'avatar');

        if (!result) {
            fail('Expected result to be defined');
            return;
        }
        // hasVirtualPerkAccess = true (Legendary role matches)
        expect(result.itemKey).toBe('avatar.legendary.001');
        expect(result.storageKey).toBe('avatars/legendary-001.png');
    });

    it('IS-R-6: no fallback available → returns undefined', async function () {
        // Catalog is empty — no equippable item for Common in avatar slot
        catalogCache._replaceForTesting([]);
        mongo.inventories.set('user-1', makeInventory('user-1', [], {}));

        const result = await inventoryService.resolveEquippedAsync('user-1', Role.Common, 'avatar');

        expect(result).toBeUndefined();
    });
});

// ---------------------------------------------------------------------------
// seedDefaultsAsync
// ---------------------------------------------------------------------------

describe('InventoryService.seedDefaultsAsync', function () {
    let mongo: FakeMongoService;

    beforeEach(function () {
        mongo = new FakeMongoService();
        inventoryService._setMongoServiceForTesting(mongo);
    });

    afterEach(function () {
        inventoryService._setMongoServiceForTesting(null);
        clearCatalog();
    });

    it('IS-SD-1: calls grantAsync twice (avatar + cardback) with source=default and correct dedupKeys', async function () {
        catalogCache._replaceForTesting([
            makeCatalogItem({ key: 'avatar.common.115_tfc', slot: 'avatar', roleGrants: [Role.Common], displayOrder: 1 }),
            makeCatalogItem({ key: 'cardback.common.001', slot: 'cardback', roleGrants: [Role.Common], displayOrder: 1 }),
        ]);

        await inventoryService.seedDefaultsAsync('user-1', Role.Common);

        expect(mongo.grantCalls.length).toBe(2);
        const sources = mongo.grantCalls.map((c) => c.source);
        expect(sources.every((s) => s === 'default')).toBe(true);

        const dedupKeys = mongo.grantCalls.map((c) => c.dedupKey);
        expect(dedupKeys).toContain('default:user-1:avatar.common.115_tfc');
        expect(dedupKeys).toContain('default:user-1:cardback.common.001');
    });

    it('IS-SD-2: skips slot with no equippable item (no avatar in catalog) → only one grant call for cardback', async function () {
        // Only cardback is in the catalog for Common
        catalogCache._replaceForTesting([
            makeCatalogItem({ key: 'cardback.common.001', slot: 'cardback', roleGrants: [Role.Common], displayOrder: 1 }),
        ]);

        await inventoryService.seedDefaultsAsync('user-1', Role.Common);

        // Only cardback should be granted (avatar slot has no fallback)
        expect(mongo.grantCalls.length).toBe(1);
        if (!mongo.grantCalls[0]) {
            fail('Expected one grant call');
            return;
        }
        expect(mongo.grantCalls[0].itemKey).toBe('cardback.common.001');
        expect(mongo.grantCalls[0].source).toBe('default');
    });
});

