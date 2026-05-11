/**
 * InventoryService.spec.ts
 *
 * Unit tests for InventoryService. Uses catalogCache._replaceForTesting to
 * seed the in-memory catalog and a FakeMongoService injected via
 * inventoryService._setMongoServiceForTesting. No live MongoDB required.
 *
 * Test groups:
 *   canEquip          IS-CE-1 … IS-CE-5
 *   grantAsync        IS-G-1  … IS-G-2
 *   syncRolePerks     IS-S-1  … IS-S-4
 *   equipAsync        IS-E-1  … IS-E-7
 *   resolveEquipped   IS-R-1  … IS-R-5
 *   seedDefaults      IS-SD-1 … IS-SD-2
 */

import { catalogCache } from '../../server/cosmetics/CatalogCache';
import type { ICatalogItem } from '../../server/cosmetics/CatalogTypes';
import {
    inventoryService,
    InventoryEquipError,
    type IMongoServiceLike,
    type IGrantParams,
} from '../../server/cosmetics/InventoryService';
import type { IInventoryGrant, IInventoryItem, IUserInventory } from '../../server/cosmetics/InventoryTypes';
import type { Slot } from '../../server/cosmetics/CatalogTypes';
import { Role } from '../../server/utils/RoleUtils';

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

    public preferenceMirrorWrites: { userId: string; prefs: { avatar?: string; cardback?: string } }[] = [];

    public updateUserPreferenceMirrorAsync(
        userId: string,
        prefs: { avatar?: string; cardback?: string }
    ): Promise<void> {
        this.preferenceMirrorWrites.push({ userId, prefs });
        return Promise.resolve();
    }
}

// ---------------------------------------------------------------------------
// Catalog item factory
// ---------------------------------------------------------------------------

function makeCatalogItem(overrides: Partial<ICatalogItem> = {}): ICatalogItem {
    return {
        key: 'avatar.common.001',
        slot: 'avatar',
        rarity: 'common',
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
        itemKey: 'avatar.common.001',
        source: 'rolePerk',
        grantedAt: '2026-01-01T00:00:00.000Z',
        context: { role: Role.Common },
        dedupKey: 'rolePerk:Common:user-1:avatar.common.001',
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
        const item = makeItem({ source: 'default', dedupKey: 'default:user-1:avatar.common.001' });
        const result = inventoryService.canEquip(item, { id: 'user-1', role: Role.Common });
        expect(result).toBe(true);
    });

    it('IS-CE-2: source=rolePerk + catalog has user role in roleGrants → true', function () {
        catalogCache._replaceForTesting([
            makeCatalogItem({ key: 'avatar.common.001', roleGrants: [Role.Common], enabled: true }),
        ]);
        const item = makeItem({ source: 'rolePerk' });
        const result = inventoryService.canEquip(item, { id: 'user-1', role: Role.Common });
        expect(result).toBe(true);
    });

    it('IS-CE-3: source=rolePerk + catalog roleGrants does NOT include user role → false', function () {
        catalogCache._replaceForTesting([
            makeCatalogItem({ key: 'avatar.common.001', roleGrants: [Role.Legendary], enabled: true }),
        ]);
        const item = makeItem({ source: 'rolePerk' });
        const result = inventoryService.canEquip(item, { id: 'user-1', role: Role.Common });
        expect(result).toBe(false);
    });

    it('IS-CE-4: source=rolePerk + catalog item disabled → false', function () {
        catalogCache._replaceForTesting([
            makeCatalogItem({ key: 'avatar.common.001', roleGrants: [Role.Common], enabled: false }),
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
            itemKey: 'avatar.common.001',
            source: 'rolePerk',
            context: { role: Role.Common },
            dedupKey: 'rolePerk:Common:user-1:avatar.common.001',
        };

        const first = await inventoryService.grantAsync(params);
        const second = await inventoryService.grantAsync(params);

        if (!first) {
            fail('Expected first to be non-null');
            return;
        }
        expect(first.itemKey).toBe('avatar.common.001');
        expect(second).toBeNull();
    });

    it('IS-G-2: grant context is preserved into the underlying call', async function () {
        const params: IGrantParams = {
            userId: 'user-1',
            itemKey: 'avatar.common.001',
            source: 'rolePerk',
            context: { role: Role.Legendary },
            dedupKey: 'rolePerk:Legendary:user-1:avatar.common.001',
        };

        await inventoryService.grantAsync(params);

        expect(mongo.grantCalls.length).toBe(1);
        const call = mongo.grantCalls[0];
        if (!call) {
            fail('Expected one grant call');
            return;
        }
        expect(call.context.role).toBe(Role.Legendary);
        expect(call.source).toBe('rolePerk');
    });
});

// ---------------------------------------------------------------------------
// syncRolePerksAsync
// ---------------------------------------------------------------------------

describe('InventoryService.syncRolePerksAsync', function () {
    let mongo: FakeMongoService;

    beforeEach(function () {
        mongo = new FakeMongoService();
        inventoryService._setMongoServiceForTesting(mongo);
    });

    afterEach(function () {
        inventoryService._setMongoServiceForTesting(null);
        clearCatalog();
    });

    it('IS-S-1: 2 eligible catalog items + empty inventory → grants both with correct fields', async function () {
        catalogCache._replaceForTesting([
            makeCatalogItem({ key: 'avatar.common.001', slot: 'avatar', roleGrants: [Role.Common] }),
            makeCatalogItem({ key: 'cardback.common.001', slot: 'cardback', roleGrants: [Role.Common] }),
        ]);

        await inventoryService.syncRolePerksAsync('user-1', Role.Common);

        expect(mongo.grantCalls.length).toBe(2);

        for (const call of mongo.grantCalls) {
            expect(call.source).toBe('rolePerk');
            expect(call.context.role).toBe(Role.Common);
            expect(call.userId).toBe('user-1');
        }

        const keys = mongo.grantCalls.map((c) => c.dedupKey);
        expect(keys).toContain('rolePerk:Common:user-1:avatar.common.001');
        expect(keys).toContain('rolePerk:Common:user-1:cardback.common.001');
    });

    it('IS-S-2: one item already in inventory as rolePerk → only grants the missing one', async function () {
        catalogCache._replaceForTesting([
            makeCatalogItem({ key: 'avatar.common.001', slot: 'avatar', roleGrants: [Role.Common] }),
            makeCatalogItem({ key: 'cardback.common.001', slot: 'cardback', roleGrants: [Role.Common] }),
        ]);

        // Pre-seed inventory with avatar already as rolePerk
        mongo.inventories.set('user-1', makeInventory('user-1', [
            makeItem({ itemKey: 'avatar.common.001', source: 'rolePerk' }),
        ]));

        await inventoryService.syncRolePerksAsync('user-1', Role.Common);

        // Only cardback should be granted
        expect(mongo.grantCalls.length).toBe(1);
        if (!mongo.grantCalls[0]) {
            fail('Expected one grant call');
            return;
        }
        expect(mongo.grantCalls[0].itemKey).toBe('cardback.common.001');
    });

    it('IS-S-3: same itemKey in inventory as shopPurchase → still grants as rolePerk (separate row)', async function () {
        catalogCache._replaceForTesting([
            makeCatalogItem({ key: 'avatar.common.001', slot: 'avatar', roleGrants: [Role.Common] }),
        ]);

        // Pre-seed with avatar as shopPurchase, not rolePerk
        mongo.inventories.set('user-1', makeInventory('user-1', [
            makeItem({
                itemKey: 'avatar.common.001',
                source: 'shopPurchase',
                dedupKey: 'shopPurchase:user-1:avatar.common.001',
            }),
        ]));

        await inventoryService.syncRolePerksAsync('user-1', Role.Common);

        // Should grant once as rolePerk because no rolePerk row exists for this key
        expect(mongo.grantCalls.length).toBe(1);
        if (!mongo.grantCalls[0]) {
            fail('Expected one grant call');
            return;
        }
        expect(mongo.grantCalls[0].source).toBe('rolePerk');
        expect(mongo.grantCalls[0].itemKey).toBe('avatar.common.001');
    });

    it('IS-S-4: no eligible catalog items for role → zero grant calls', async function () {
        // Catalog items exist but none match Common role
        catalogCache._replaceForTesting([
            makeCatalogItem({ key: 'avatar.legendary.001', slot: 'avatar', roleGrants: [Role.Legendary] }),
        ]);

        await inventoryService.syncRolePerksAsync('user-1', Role.Common);

        expect(mongo.grantCalls.length).toBe(0);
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

    it('IS-E-1: happy path — calls equipItemAsync with correct args', async function () {
        catalogCache._replaceForTesting([
            makeCatalogItem({ key: 'avatar.common.001', slot: 'avatar', enabled: true, roleGrants: [Role.Common] }),
        ]);
        mongo.inventories.set('user-1', makeInventory('user-1', [
            makeItem({ itemKey: 'avatar.common.001', source: 'rolePerk' }),
        ]));

        await inventoryService.equipAsync({ id: 'user-1', role: Role.Common }, 'avatar', 'avatar.common.001');

        expect(mongo.equipCalls.length).toBe(1);
        if (!mongo.equipCalls[0]) {
            fail('Expected one equip call');
            return;
        }
        expect(mongo.equipCalls[0].userId).toBe('user-1');
        expect(mongo.equipCalls[0].slot).toBe('avatar');
        expect(mongo.equipCalls[0].itemKey).toBe('avatar.common.001');
    });

    it('IS-E-2: throws CATALOG_MISSING when item not in catalog', async function () {
        catalogCache._replaceForTesting([]);
        mongo.inventories.set('user-1', makeInventory('user-1', []));

        let thrown: InventoryEquipError | null = null;
        try {
            await inventoryService.equipAsync({ id: 'user-1', role: Role.Common }, 'avatar', 'avatar.common.001');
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
            makeCatalogItem({ key: 'avatar.common.001', slot: 'avatar', enabled: false }),
        ]);
        mongo.inventories.set('user-1', makeInventory('user-1', [
            makeItem({ itemKey: 'avatar.common.001' }),
        ]));

        let thrown: InventoryEquipError | null = null;
        try {
            await inventoryService.equipAsync({ id: 'user-1', role: Role.Common }, 'avatar', 'avatar.common.001');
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
            makeCatalogItem({ key: 'avatar.common.001', slot: 'avatar', enabled: true }),
        ]);
        mongo.inventories.set('user-1', makeInventory('user-1', [
            makeItem({ itemKey: 'avatar.common.001' }),
        ]));

        let thrown: InventoryEquipError | null = null;
        try {
            // Try to equip in 'cardback' slot but item is for 'avatar'
            await inventoryService.equipAsync({ id: 'user-1', role: Role.Common }, 'cardback', 'avatar.common.001');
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

    it('IS-E-5: throws NOT_OWNED when user does not own the item', async function () {
        catalogCache._replaceForTesting([
            makeCatalogItem({ key: 'avatar.common.001', slot: 'avatar', enabled: true, roleGrants: [Role.Common] }),
        ]);
        // User has an inventory but no items
        mongo.inventories.set('user-1', makeInventory('user-1', []));

        let thrown: InventoryEquipError | null = null;
        try {
            await inventoryService.equipAsync({ id: 'user-1', role: Role.Common }, 'avatar', 'avatar.common.001');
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

    it('IS-E-6: throws ROLE_LOCKED when only owned row is rolePerk and user role no longer in catalog roleGrants', async function () {
        // Item now only grants to Legendary, not Common
        catalogCache._replaceForTesting([
            makeCatalogItem({ key: 'avatar.common.001', slot: 'avatar', enabled: true, roleGrants: [Role.Legendary] }),
        ]);
        // User owns it as rolePerk from when they were Legendary, now demoted to Common
        mongo.inventories.set('user-1', makeInventory('user-1', [
            makeItem({ itemKey: 'avatar.common.001', source: 'rolePerk' }),
        ]));

        let thrown: InventoryEquipError | null = null;
        try {
            await inventoryService.equipAsync({ id: 'user-1', role: Role.Common }, 'avatar', 'avatar.common.001');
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

    it('IS-E-7: multi-source happy path — owns rolePerk (locked) AND shopPurchase (unlocked); equips successfully', async function () {
        // Item only grants to Legendary now (rolePerk locked for Common)
        catalogCache._replaceForTesting([
            makeCatalogItem({ key: 'avatar.common.001', slot: 'avatar', enabled: true, roleGrants: [Role.Legendary] }),
        ]);
        // User owns the item both as a locked rolePerk and an unlocked shopPurchase
        mongo.inventories.set('user-1', makeInventory('user-1', [
            makeItem({ itemKey: 'avatar.common.001', source: 'rolePerk', dedupKey: 'rolePerk:Legendary:user-1:avatar.common.001' }),
            makeItem({ itemKey: 'avatar.common.001', source: 'shopPurchase', dedupKey: 'shopPurchase:user-1:avatar.common.001' }),
        ]));

        // Should NOT throw because shopPurchase row is equippable regardless of role
        await inventoryService.equipAsync({ id: 'user-1', role: Role.Common }, 'avatar', 'avatar.common.001');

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

    it('IS-R-1: equipped slot with valid owned + equippable item → returns {itemKey, storageKey}', async function () {
        catalogCache._replaceForTesting([
            makeCatalogItem({
                key: 'avatar.common.001',
                slot: 'avatar',
                enabled: true,
                roleGrants: [Role.Common],
                assets: { storageKey: 'avatars/common-001.png' },
            }),
        ]);
        mongo.inventories.set('user-1', makeInventory(
            'user-1',
            [makeItem({ itemKey: 'avatar.common.001', source: 'rolePerk' })],
            { avatar: 'avatar.common.001' }
        ));

        const result = await inventoryService.resolveEquippedAsync('user-1', Role.Common, 'avatar');

        if (!result) {
            fail('Expected result to be defined');
            return;
        }
        expect(result.itemKey).toBe('avatar.common.001');
        expect(result.storageKey).toBe('avatars/common-001.png');
    });

    it('IS-R-2: equipped slot empty → returns fallback (firstEquippable)', async function () {
        catalogCache._replaceForTesting([
            makeCatalogItem({
                key: 'avatar.common.001',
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
        expect(result.itemKey).toBe('avatar.common.001');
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
                key: 'avatar.common.001',
                slot: 'avatar',
                enabled: true,
                roleGrants: [Role.Common],
                assets: { storageKey: 'avatars/common-001.png' },
                displayOrder: 2,
            }),
        ]);
        mongo.inventories.set('user-1', makeInventory(
            'user-1',
            [makeItem({ itemKey: 'avatar.rare.001', source: 'rolePerk' })],
            { avatar: 'avatar.rare.001' }
        ));

        const result = await inventoryService.resolveEquippedAsync('user-1', Role.Common, 'avatar');

        // Should fall back to the enabled common avatar
        if (!result) {
            fail('Expected result to be defined');
            return;
        }
        expect(result.itemKey).toBe('avatar.common.001');
    });

    it('IS-R-4: equipped rolePerk item, user demoted → returns fallback', async function () {
        catalogCache._replaceForTesting([
            makeCatalogItem({
                key: 'avatar.legendary.001',
                slot: 'avatar',
                enabled: true,
                roleGrants: [Role.Legendary], // user is now Common — locked
                assets: { storageKey: 'avatars/legendary-001.png' },
                displayOrder: 1,
            }),
            makeCatalogItem({
                key: 'avatar.common.001',
                slot: 'avatar',
                enabled: true,
                roleGrants: [Role.Common],
                assets: { storageKey: 'avatars/common-001.png' },
                displayOrder: 2,
            }),
        ]);
        mongo.inventories.set('user-1', makeInventory(
            'user-1',
            [makeItem({ itemKey: 'avatar.legendary.001', source: 'rolePerk', dedupKey: 'rolePerk:Legendary:user-1:avatar.legendary.001' })],
            { avatar: 'avatar.legendary.001' }
        ));

        const result = await inventoryService.resolveEquippedAsync('user-1', Role.Common, 'avatar');

        if (!result) {
            fail('Expected result to be defined');
            return;
        }
        // Falls back to first equippable for Common
        expect(result.itemKey).toBe('avatar.common.001');
    });

    it('IS-R-5: no fallback available → returns undefined', async function () {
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
            makeCatalogItem({ key: 'avatar.common.001', slot: 'avatar', roleGrants: [Role.Common], displayOrder: 1 }),
            makeCatalogItem({ key: 'cardback.common.001', slot: 'cardback', roleGrants: [Role.Common], displayOrder: 1 }),
        ]);

        await inventoryService.seedDefaultsAsync('user-1', Role.Common);

        expect(mongo.grantCalls.length).toBe(2);
        const sources = mongo.grantCalls.map((c) => c.source);
        expect(sources.every((s) => s === 'default')).toBe(true);

        const dedupKeys = mongo.grantCalls.map((c) => c.dedupKey);
        expect(dedupKeys).toContain('default:user-1:avatar.common.001');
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

// ---------------------------------------------------------------------------
// reprojectPreferencesAsync
// ---------------------------------------------------------------------------

describe('InventoryService.reprojectPreferencesAsync (IS-RP)', function () {
    let mongo: FakeMongoService;

    beforeEach(function () {
        mongo = new FakeMongoService();
        inventoryService._setMongoServiceForTesting(mongo);
    });

    afterEach(function () {
        inventoryService._setMongoServiceForTesting(null);
        clearCatalog();
    });

    it('IS-RP-1: writes resolved storageKeys for both slots to the preference mirror', async function () {
        const items: ICatalogItem[] = [
            { key: 'avatar.common.001', slot: 'avatar', rarity: 'common', tags: [], assets: { storageKey: 'avatar/common/115_tfc/avatar.webp' }, enabled: true, roleGrants: [Role.Common, Role.Legendary], displayOrder: 1, createdAt: '2026-01-01' },
            { key: 'cardback.default', slot: 'cardback', rarity: 'common', tags: [], assets: { storageKey: 'cardback/default/lorcana.webp' }, enabled: true, roleGrants: [Role.Common, Role.Legendary], displayOrder: 1, createdAt: '2026-01-01' },
        ];
        catalogCache._replaceForTesting(items);

        // Give the user owned items + equipped state
        mongo.inventories.set('user-1', {
            userId: 'user-1',
            items: [
                { itemKey: 'avatar.common.001', source: 'default', grantedAt: '2026-01-01', context: {}, dedupKey: 'd1' },
                { itemKey: 'cardback.default', source: 'default', grantedAt: '2026-01-01', context: {}, dedupKey: 'd2' },
            ],
            equipped: { avatar: 'avatar.common.001', cardback: 'cardback.default' },
            updatedAt: '2026-01-01',
        });

        await inventoryService.reprojectPreferencesAsync('user-1', Role.Common);

        expect(mongo.preferenceMirrorWrites.length).toBe(1);
        const write = mongo.preferenceMirrorWrites[0];
        if (!write) {
            fail('Expected one preference mirror write');
            return;
        }
        expect(write.userId).toBe('user-1');
        expect(write.prefs.avatar).toBe('avatar/common/115_tfc/avatar.webp');
        expect(write.prefs.cardback).toBe('cardback/default/lorcana.webp');
    });
});
