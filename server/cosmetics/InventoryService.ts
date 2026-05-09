/**
 * InventoryService.ts — Phase 2 (PR4a)
 *
 * Owns ownership writes, equip writes, and read-time role-perk reconciliation.
 * UserFactory + RoleUtils switch to this in PR4b; this file is wired up but
 * not yet consumed by the app.
 */

import type { Role } from '../utils/RoleUtils';
import type { Slot } from './CatalogTypes';
import { catalogCache } from './CatalogCache';
import type {
    GrantSource,
    IInventoryGrant,
    IInventoryItem,
    IInventoryItemContext,
    IUserInventory,
} from './InventoryTypes';
import { getMongoDbServiceAsync } from '../services/MongoDBService';

export interface IGrantParams {
    userId: string;
    itemKey: string;
    source: GrantSource;
    context: IInventoryItemContext;
    dedupKey: string;
}

export interface IEquipUser {
    id: string;
    role: Role;
}

/**
 * Domain error for inventory operations. Thrown by equipAsync when the
 * caller attempts to equip an item they do not own, that doesn't match the
 * slot, or that they cannot equip given their current role.
 */
export class InventoryEquipError extends Error {
    public readonly code:
      | 'NOT_OWNED'
      | 'CATALOG_MISSING'
      | 'CATALOG_DISABLED'
      | 'SLOT_MISMATCH'
      | 'ROLE_LOCKED';

    public constructor(
        code: 'NOT_OWNED' | 'CATALOG_MISSING' | 'CATALOG_DISABLED' | 'SLOT_MISMATCH' | 'ROLE_LOCKED',
        message: string
    ) {
        super(message);
        this.name = 'InventoryEquipError';
        this.code = code;
    }
}

/**
 * Minimal MongoDBService surface used by InventoryService — defined here
 * so tests can inject a fake without pulling in the full service.
 */
export interface IMongoServiceLike {
    getInventoryAsync(userId: string): Promise<IUserInventory | null>;
    grantInventoryItemInTransactionAsync(
        grant: Omit<IInventoryGrant, '_id'>
    ): Promise<IInventoryItem | null>;
    equipItemAsync(userId: string, slot: Slot, itemKey: string): Promise<void>;
    updateUserPreferenceMirrorAsync(userId: string, prefs: { avatar?: string; cardback?: string }): Promise<void>;
}

class InventoryServiceImpl {
    private mongoOverride: IMongoServiceLike | null = null;

    /** Test-only — inject a fake MongoDBService implementation. */
    public _setMongoServiceForTesting(svc: IMongoServiceLike | null): void {
        this.mongoOverride = svc;
    }

    private async getMongoServiceAsync(): Promise<IMongoServiceLike | null> {
        if (this.mongoOverride) {
            return this.mongoOverride;
        }
        const svc = await getMongoDbServiceAsync();
        return svc as IMongoServiceLike | null;
    }

    /**
     * Returns the user inventory after running role-perk reconciliation.
     * If the user has no inventory yet, returns an empty shell.
     */
    public async listAsync(userId: string, role: Role): Promise<IUserInventory> {
        await this.syncRolePerksAsync(userId, role);
        const dbService = await this.getMongoServiceAsync();
        if (!dbService) {
            return this.emptyInventory(userId);
        }
        const inv = await dbService.getInventoryAsync(userId);
        return inv ?? this.emptyInventory(userId);
    }

    /**
     * Grants an item. Idempotent on dedupKey (returns null on duplicate).
     * Returns the granted item on success.
     */
    public async grantAsync(params: IGrantParams): Promise<IInventoryItem | null> {
        const dbService = await this.getMongoServiceAsync();
        if (!dbService) {
            return null;
        }
        const grant: Omit<IInventoryGrant, '_id'> = {
            userId: params.userId,
            itemKey: params.itemKey,
            source: params.source,
            context: params.context,
            dedupKey: params.dedupKey,
            createdAt: new Date().toISOString(),
        };
        return dbService.grantInventoryItemInTransactionAsync(grant);
    }

    /**
     * Reconciles role-perk grants. For every catalog item whose roleGrants
     * includes the user's current role, grants it as source:'rolePerk' if
     * the user doesn't already have it via that source. Idempotent —
     * duplicate dedupKeys are no-ops.
     */
    public async syncRolePerksAsync(userId: string, role: Role): Promise<void> {
        if (!catalogCache.isLoaded()) {
            await catalogCache.refreshAsync();
        }
        const eligible = catalogCache.listByRoleGrants(role);
        if (eligible.length === 0) {
            return;
        }

        const dbService = await this.getMongoServiceAsync();
        if (!dbService) {
            return;
        }

        const inventory = await dbService.getInventoryAsync(userId);
        const existingPerkKeys = new Set(
            (inventory?.items ?? [])
                .filter((it) => it.source === 'rolePerk')
                .map((it) => it.itemKey)
        );

        for (const item of eligible) {
            if (existingPerkKeys.has(item.key)) {
                continue;
            }
            await this.grantAsync({
                userId,
                itemKey: item.key,
                source: 'rolePerk',
                context: { role },
                dedupKey: `rolePerk:${role}:${userId}:${item.key}`,
            });
        }
    }

    /**
     * Seeds first-time defaults for a new user. Picks the lowest-displayOrder
     * equippable item from each of (avatar, cardback) for the given role.
     * Idempotent via dedupKey 'default:<userId>:<itemKey>'.
     */
    public async seedDefaultsAsync(userId: string, role: Role): Promise<void> {
        if (!catalogCache.isLoaded()) {
            await catalogCache.refreshAsync();
        }
        const slots: Slot[] = ['avatar', 'cardback'];
        for (const slot of slots) {
            const fallback = catalogCache.firstEquippable(slot, role);
            if (!fallback) {
                continue;
            }
            await this.grantAsync({
                userId,
                itemKey: fallback.key,
                source: 'default',
                context: {},
                dedupKey: `default:${userId}:${fallback.key}`,
            });
        }
    }

    /**
     * Pure equippability check. For source:'rolePerk', resolves dynamically
     * against the live catalog so admin updates to roleGrants take effect
     * immediately. For other sources, the item is unconditionally equippable.
     */
    public canEquip(item: IInventoryItem, user: IEquipUser): boolean {
        if (item.source !== 'rolePerk') {
            return true;
        }
        const catalogItem = catalogCache.getByKey(item.itemKey);
        if (!catalogItem || !catalogItem.enabled) {
            return false;
        }
        if (!catalogItem.roleGrants || catalogItem.roleGrants.length === 0) {
            return false;
        }
        return catalogItem.roleGrants.includes(user.role);
    }

    /**
     * Equips an item in the given slot. Verifies catalog presence/enabled/slot
     * match, ownership, and at least one owned row passes canEquip. Throws
     * InventoryEquipError on any failure.
     */
    public async equipAsync(user: IEquipUser, slot: Slot, itemKey: string): Promise<void> {
        if (!catalogCache.isLoaded()) {
            await catalogCache.refreshAsync();
        }
        const catalogItem = catalogCache.getByKey(itemKey);
        if (!catalogItem) {
            throw new InventoryEquipError('CATALOG_MISSING', `Catalog item ${itemKey} not found`);
        }
        if (!catalogItem.enabled) {
            throw new InventoryEquipError('CATALOG_DISABLED', `Catalog item ${itemKey} is disabled`);
        }
        if (catalogItem.slot !== slot) {
            throw new InventoryEquipError(
                'SLOT_MISMATCH',
                `Item ${itemKey} is for slot ${catalogItem.slot}, not ${slot}`
            );
        }

        const dbService = await this.getMongoServiceAsync();
        if (!dbService) {
            throw new InventoryEquipError('NOT_OWNED', 'Database unavailable');
        }
        const inventory = await dbService.getInventoryAsync(user.id);
        if (!inventory) {
            throw new InventoryEquipError('NOT_OWNED', `User ${user.id} has no inventory`);
        }

        const ownedRows = inventory.items.filter((it) => it.itemKey === itemKey);
        if (ownedRows.length === 0) {
            throw new InventoryEquipError('NOT_OWNED', `User ${user.id} does not own ${itemKey}`);
        }

        const equippableRow = ownedRows.find((it) => this.canEquip(it, user));
        if (!equippableRow) {
            throw new InventoryEquipError(
                'ROLE_LOCKED',
                `User ${user.id} cannot equip ${itemKey} (role check failed)`
            );
        }

        await dbService.equipItemAsync(user.id, slot, itemKey);
    }

    /**
     * Resolves the equipped storageKey (or fallback) for a slot. Used by PR4b
     * to project equipped state into userProfiles.preferences for legacy
     * Gameboard compatibility.
     */
    public async resolveEquippedAsync(
        userId: string,
        role: Role,
        slot: Slot
    ): Promise<{ itemKey: string; storageKey?: string } | undefined> {
        if (!catalogCache.isLoaded()) {
            await catalogCache.refreshAsync();
        }
        const dbService = await this.getMongoServiceAsync();
        if (!dbService) {
            return undefined;
        }
        const inventory = await dbService.getInventoryAsync(userId);

        const equippedKey = inventory?.equipped[slot];
        if (equippedKey) {
            const catalogItem = catalogCache.getByKey(equippedKey);
            const ownedRows = (inventory?.items ?? []).filter((it) => it.itemKey === equippedKey);
            const isEquippable =
                catalogItem !== undefined &&
                catalogItem.enabled &&
                catalogItem.slot === slot &&
                ownedRows.some((row) => this.canEquip(row, { id: userId, role }));
            if (isEquippable && catalogItem) {
                return { itemKey: equippedKey, storageKey: catalogItem.assets.storageKey };
            }
        }

        const fallback = catalogCache.firstEquippable(slot, role);
        if (!fallback) {
            return undefined;
        }
        return { itemKey: fallback.key, storageKey: fallback.assets.storageKey };
    }

    /**
     * Re-projects the user's inventory.equipped → userProfiles.preferences mirror.
     * Called on login and on role transitions so that legacy Gameboard reads of
     * preferences.{avatar,cardback} reflect the user's current effective equipped
     * items (with role-perk fallback applied when canEquip fails).
     *
     * Idempotent — writes only if at least one slot's projected storageKey differs
     * from the current preference value.
     */
    public async reprojectPreferencesAsync(userId: string, role: Role): Promise<void> {
        const dbService = await this.getMongoServiceAsync();
        if (!dbService) {
            return;
        }
        const slots: Slot[] = ['avatar', 'cardback'];
        const next: { avatar?: string; cardback?: string } = {};
        for (const slot of slots) {
            const resolved = await this.resolveEquippedAsync(userId, role, slot);
            if (resolved?.storageKey !== undefined) {
                next[slot] = resolved.storageKey;
            }
        }
        if (next.avatar === undefined && next.cardback === undefined) {
            return;
        }
        await dbService.updateUserPreferenceMirrorAsync(userId, next);
    }

    private emptyInventory(userId: string): IUserInventory {
        return {
            userId,
            items: [],
            equipped: {},
            updatedAt: new Date().toISOString(),
        };
    }
}

export const inventoryService = new InventoryServiceImpl();
