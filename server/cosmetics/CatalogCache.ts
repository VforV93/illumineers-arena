/**
 * CatalogCache.ts — Phase 1 (PR3)
 *
 * In-memory snapshot of CATALOG_items, refreshed lazily on boot and after
 * admin mutations. Replaces server/services/AssetCatalogCache.ts; legacy file
 * kept until PR3b switches all callers.
 *
 * The transitional getById() helper accepts either an opaque key OR a legacy
 * storage-path string so existing userProfiles.preferences values keep
 * resolving during the rename window. PR4 migrates user prefs to opaque keys
 * and deletes both getByStorageKey() and getById().
 */

import type { ICatalogItem, Slot } from './CatalogTypes';
import type { Role } from '../utils/RoleUtils';
import { getMongoDbServiceAsync } from '../services/MongoDBService';
import { logger } from '../logger';

class CatalogCacheImpl {
    private byKey = new Map<string, ICatalogItem>();
    private byStorageKey = new Map<string, ICatalogItem>();
    private bySlot = new Map<Slot, ICatalogItem[]>();
    private loaded = false;

    public async refreshAsync(): Promise<void> {
        const dbService = await getMongoDbServiceAsync();
        if (!dbService) {
            return;
        }

        const all = await dbService.listCatalogItemsAsync(false);

        const byKey = new Map<string, ICatalogItem>();
        const byStorageKey = new Map<string, ICatalogItem>();
        const bySlot = new Map<Slot, ICatalogItem[]>();

        for (const item of all) {
            byKey.set(item.key, item);
            if (item.assets.storageKey !== undefined && item.assets.storageKey !== '') {
                byStorageKey.set(item.assets.storageKey, item);
            }
            const list = bySlot.get(item.slot) ?? [];
            list.push(item);
            bySlot.set(item.slot, list);
        }

        for (const list of bySlot.values()) {
            list.sort((a, b) => {
                const ao = a.displayOrder ?? Number.MAX_SAFE_INTEGER;
                const bo = b.displayOrder ?? Number.MAX_SAFE_INTEGER;
                if (ao !== bo) {
                    return ao - bo;
                }
                return a.createdAt.localeCompare(b.createdAt);
            });
        }

        this.byKey = byKey;
        this.byStorageKey = byStorageKey;
        this.bySlot = bySlot;
        this.loaded = true;
        logger.info(`CatalogCache: loaded ${all.length} items`);
    }

    public isLoaded(): boolean {
        return this.loaded;
    }

    public getByKey(key: string): ICatalogItem | undefined {
        return this.byKey.get(key);
    }

    /** Compatibility lookup — used while userProfiles.preferences still hold legacy storage paths. PR4 deletes this. */
    public getByStorageKey(storageKey: string): ICatalogItem | undefined {
        return this.byStorageKey.get(storageKey);
    }

    /**
     * Transitional helper — tries opaque key first, falls back to legacy storage path.
     * Used by validatepreferencesForRole + assertAssetUsableAsync so existing user
     * preferences keep resolving during the rename window. PR4 deletes both callers
     * and this method.
     */
    public getById(value: string): ICatalogItem | undefined {
        return this.byKey.get(value) ?? this.byStorageKey.get(value);
    }

    public listBySlot(slot: Slot): ICatalogItem[] {
        return this.bySlot.get(slot) ?? [];
    }

    public isEquippableByRole(item: ICatalogItem, role: Role): boolean {
        if (!item.enabled) {
            return false;
        }
        if (!item.roleGrants || item.roleGrants.length === 0) {
            return false;
        }
        return item.roleGrants.includes(role);
    }

    public firstEquippable(slot: Slot, role: Role): ICatalogItem | undefined {
        return this.listBySlot(slot).find((i) => this.isEquippableByRole(i, role));
    }

    /**
     * Lists every enabled catalog item where roleGrants contains the given role.
     * Used by InventoryService.syncRolePerksAsync to determine which items to
     * auto-grant when a user logs in or transitions to a new role.
     */
    public listByRoleGrants(role: Role): ICatalogItem[] {
        const out: ICatalogItem[] = [];
        for (const item of this.byKey.values()) {
            if (!item.enabled) {
                continue;
            }
            if (item.roleGrants && item.roleGrants.includes(role)) {
                out.push(item);
            }
        }
        return out;
    }

    /**
     * Test-only — pre-populates the cache without touching Mongo.
     * PR4 can keep this helper or remove it.
     */
    public _replaceForTesting(items: ICatalogItem[]): void {
        this.byKey.clear();
        this.byStorageKey.clear();
        this.bySlot.clear();
        for (const item of items) {
            this.byKey.set(item.key, item);
            if (item.assets.storageKey) {
                this.byStorageKey.set(item.assets.storageKey, item);
            }
            const list = this.bySlot.get(item.slot) ?? [];
            list.push(item);
            this.bySlot.set(item.slot, list);
        }
        for (const list of this.bySlot.values()) {
            list.sort((a, b) => (a.displayOrder ?? Number.MAX_SAFE_INTEGER) - (b.displayOrder ?? Number.MAX_SAFE_INTEGER));
        }
        this.loaded = true;
    }
}

export const catalogCache = new CatalogCacheImpl();
