/**
 * InventoryService.ts — Phase 2 (PR4a)
 *
 * Owns ownership writes, equip writes, and read-time role-perk synthesis.
 * Role-perk items are NEVER written to the database; they are synthesised
 * dynamically in listAsync and discarded after the request.
 */

import type { Role } from '../utils/RoleUtils';
import type { Slot } from './CatalogTypes';
import type { DiceCustomization } from '../services/MongoDBInterfaces';
import { catalogCache } from './CatalogCache';
import type {
    GrantSource,
    IInventoryGrant,
    IInventoryItem,
    IInventoryItemContext,
    IUserInventory,
} from './InventoryTypes';
import { getMongoDbServiceAsync } from '../services/MongoDBService';

export interface InventoryEquipResult {
    itemKey: string;
    storageKey?: string;
    dice?: DiceCustomization;
}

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
     * Returns the user's persistent inventory merged with virtual role-perk
     * rows synthesised from the catalog. Virtual rows carry source:'rolePerk'
     * and are never written to the database. Items already present in the
     * persistent inventory are not duplicated.
     */
    public async listAsync(userId: string, role: Role): Promise<IUserInventory> {
        // Ensure cache is warm.
        if (!catalogCache.isLoaded()) {
            await catalogCache.refreshAsync();
        }
        const dbService = await this.getMongoServiceAsync();
        const persistent = dbService
            ? (await dbService.getInventoryAsync(userId)) ?? this.emptyInventory(userId)
            : this.emptyInventory(userId);

        // Build virtual role-perk rows from catalog — no DB write.
        const persistentKeys = new Set(persistent.items.map((it) => it.itemKey));
        const now = new Date().toISOString();
        const virtualPerkItems: IInventoryItem[] = catalogCache
            .listByRoleGrants(role)
            .filter((catalogItem) => !persistentKeys.has(catalogItem.key))
            .map((catalogItem) => ({
                itemKey: catalogItem.key,
                source: 'rolePerk' as const,
                grantedAt: now,
                context: { role },
                dedupKey: '',
            }));

        return {
            ...persistent,
            items: [...persistent.items, ...virtualPerkItems],
        };
    }

    /**
     * Grants an item. Idempotent on dedupKey (returns null on duplicate).
     * Returns the granted item on success. Throws if source is 'rolePerk' —
     * role-perk items are synthesised at read time and must never be persisted.
     */
    public async grantAsync(params: IGrantParams): Promise<IInventoryItem | null> {
        if (params.source === 'rolePerk') {
            throw new Error(
                'InventoryService.grantAsync: source "rolePerk" must never be persisted. ' +
                'Role-perk items are synthesised at read time in listAsync.'
            );
        }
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
     * immediately. For other sources, the item is unconditionally equippable
     * from an ownership standpoint (catalog enabled/slot checks are done in
     * equipAsync).
     */
    public canEquip(item: IInventoryItem, user: IEquipUser): boolean {
        if (item.source !== 'rolePerk') {
            return true;
        }
        const catalogItem = catalogCache.getByKey(item.itemKey);
        if (!catalogItem || !catalogItem.enabled) {
            return false;
        }
        return (catalogItem.roleGrants ?? []).includes(user.role);
    }

    /**
     * Equips an item in the given slot. Verifies catalog presence/enabled/slot
     * match, then checks ownership via persistent rows or virtual role-perk
     * entitlement. Throws InventoryEquipError on any failure.
     */
    public async equipAsync(user: IEquipUser, slot: Slot, itemKey: string): Promise<InventoryEquipResult> {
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

        // Check persistent ownership first.
        const ownedRows = (inventory?.items ?? []).filter((it) => it.itemKey === itemKey);

        if (ownedRows.length === 0) {
            // No persistent ownership — check virtual role-perk entitlement.
            const isVirtualPerk =
                catalogItem.roleGrants !== undefined &&
                catalogItem.roleGrants.includes(user.role);
            if (!isVirtualPerk) {
                throw new InventoryEquipError('NOT_OWNED', `User ${user.id} does not own ${itemKey}`);
            }
            // Virtual role-perk — equippable by definition (catalog already verified above).
            await dbService.equipItemAsync(user.id, slot, itemKey);
            return { itemKey, storageKey: catalogItem.assets.storageKey, dice: catalogItem.assets.dice };
        }

        // Persistent ownership: at least one row must pass canEquip.
        const equippableRow = ownedRows.find((it) => this.canEquip(it, user));
        if (!equippableRow) {
            throw new InventoryEquipError(
                'ROLE_LOCKED',
                `User ${user.id} cannot equip ${itemKey} (role check failed)`
            );
        }
        await dbService.equipItemAsync(user.id, slot, itemKey);
        return { itemKey, storageKey: catalogItem.assets.storageKey, dice: catalogItem.assets.dice };
    }

    /**
     * Resolves the equipped storageKey (or fallback) for a slot. Checks
     * whether the equipped item is accessible via persistent ownership or
     * virtual role-perk entitlement. Used by PR4b to project equipped state
     * into userProfiles.preferences for legacy Gameboard compatibility.
     */
    public async resolveEquippedAsync(
        userId: string,
        role: Role,
        slot: Slot
    ): Promise<{ itemKey: string; storageKey?: string; dice?: DiceCustomization } | undefined> {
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
            if (
                catalogItem &&
                catalogItem.enabled &&
                catalogItem.slot === slot
            ) {
                // Is it accessible? Persistent ownership OR virtual role-perk.
                const persistentRows = (inventory?.items ?? []).filter(
                    (it) => it.itemKey === equippedKey
                );
                const hasPersistentAccess = persistentRows.some((row) =>
                    this.canEquip(row, { id: userId, role })
                );
                const hasVirtualPerkAccess =
                    (catalogItem.roleGrants ?? []).includes(role);

                if (hasPersistentAccess || hasVirtualPerkAccess) {
                    return { itemKey: equippedKey, storageKey: catalogItem.assets.storageKey, dice: catalogItem.assets.dice };
                }
            }
        }

        // Fall back to default for this role.
        const fallback = catalogCache.firstEquippable(slot, role);
        if (!fallback) {
            return undefined;
        }
        return { itemKey: fallback.key, storageKey: fallback.assets.storageKey, dice: fallback.assets.dice };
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
