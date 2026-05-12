/**
 * CatalogCache.ts — Phase 1 (PR3)
 *
 * In-memory snapshot of enabled CATALOG_items rows, refreshed lazily on boot
 * and after admin mutations. Replaces the original AssetCatalogCache.
 *
 * The byStorageKey index supports the user-prefs migration helper
 * (migrationHelpers.ts) which maps legacy storage paths onto opaque keys.
 * All request-path lookups go through getByKey.
 */

import type { Db } from 'mongodb';
import type { ICatalogItem, Slot } from './CatalogTypes';
import type { Role } from '../utils/RoleUtils';
import { COLLECTION_NAMES, getMongoDbServiceAsync } from '../services/MongoDBService';
import { logger } from '../logger';

class CatalogCacheImpl {
    private byKey = new Map<string, ICatalogItem>();
    private byStorageKey = new Map<string, ICatalogItem>();
    private bySlot = new Map<Slot, ICatalogItem[]>();
    private loaded = false;

    /**
     * Reloads the catalog from MongoDB. Server code omits `db` and uses the
     * initialized MongoDBService singleton. Standalone scripts must pass their
     * own `Db` — otherwise getMongoDbServiceAsync() is often null and the
     * cache stays empty.
     *
     * Only `enabled: true` documents are loaded; disabled rows remain in Mongo
     * but are excluded from this snapshot.
     */
    public async refreshAsync(db?: Db): Promise<void> {
        let all: ICatalogItem[];

        if (db !== undefined) {
            const collection = db.collection(COLLECTION_NAMES.CATALOG_ITEMS);
            const docs = await collection.find({ enabled: true }).toArray();
            all = docs as unknown as ICatalogItem[];
        } else {
            const dbService = await getMongoDbServiceAsync();
            if (!dbService) {
                logger.warn('CatalogCache.refreshAsync: MongoDBService is not initialized — catalog cache was not loaded. Pass a Db instance explicitly when calling from standalone scripts.');
                return;
            }
            all = await dbService.listCatalogItemsAsync(false);
        }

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
            this.sortSlotListInPlace(list);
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

    /**
     * Unique catalog keys in the current in-memory snapshot.
     *
     * After `refreshAsync` from MongoDB, this equals the number of enabled
     * `CATALOG_items` documents (`{ enabled: true }`), not the full collection
     * size when disabled rows exist. Test-only `_replaceForTesting` may load any
     * mix of rows, including disabled items, which then contribute to this count.
     */
    public getItemCount(): number {
        return this.byKey.size;
    }

    public getByKey(key: string): ICatalogItem | undefined {
        return this.byKey.get(key);
    }

    /**
     * Lookup by legacy storage path. Used by the user-prefs migration helper
     * (server/cosmetics/migrationHelpers.ts) to map pre-PR4 prefs onto the
     * new opaque keys. Not consumed by request paths.
     */
    public getByStorageKey(storageKey: string): ICatalogItem | undefined {
        return this.byStorageKey.get(storageKey);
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
     * Used by InventoryService.listAsync to synthesise virtual role-perk items
     * at read time. Items returned here are never persisted to the database.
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
            this.sortSlotListInPlace(list);
        }
        this.loaded = true;
    }

    /** Same ordering as Mongo refresh: displayOrder ascending, then createdAt. */
    private sortSlotListInPlace(list: ICatalogItem[]): void {
        list.sort((a, b) => {
            const ao = a.displayOrder ?? Number.MAX_SAFE_INTEGER;
            const bo = b.displayOrder ?? Number.MAX_SAFE_INTEGER;
            if (ao !== bo) {
                return ao - bo;
            }
            return a.createdAt.localeCompare(b.createdAt);
        });
    }
}

export const catalogCache = new CatalogCacheImpl();
