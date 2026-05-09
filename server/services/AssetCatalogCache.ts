import type { AssetType, IAssetCatalogEntity } from './MongoDBInterfaces';
import { getMongoDbServiceAsync } from './MongoDBService';
import type { Role } from '../utils/RoleUtils';
import { logger } from '../logger';

/**
 * In-memory snapshot of the assets catalog.
 *
 * `validatepreferencesForRole` and the per-request asset-change validators
 * call into this cache synchronously on the hot path; the cache is reloaded
 * when the admin endpoints mutate the catalog so changes are visible without
 * a redeploy. Boot-time refresh is best-effort: if it fails the cache stays
 * empty and `getById` returns null, which the callers treat as "unknown
 * asset, leave the user's stored preference alone".
 */
class AssetCatalogCacheImpl {
    private byId = new Map<string, IAssetCatalogEntity>();
    private byType = new Map<AssetType, IAssetCatalogEntity[]>();
    private loaded = false;

    public async refreshAsync(): Promise<void> {
        const dbService = await getMongoDbServiceAsync();
        if (!dbService) {
            return;
        }
        const all = await dbService.listAssetsAsync(false);
        const byId = new Map<string, IAssetCatalogEntity>();
        const byType = new Map<AssetType, IAssetCatalogEntity[]>();
        for (const asset of all) {
            byId.set(asset.id, asset);
            const list = byType.get(asset.type) ?? [];
            list.push(asset);
            byType.set(asset.type, list);
        }
        for (const list of byType.values()) {
            list.sort((a, b) => a.order - b.order);
        }
        this.byId = byId;
        this.byType = byType;
        this.loaded = true;
        logger.info(`AssetCatalogCache: loaded ${all.length} assets`);
    }

    public isLoaded(): boolean {
        return this.loaded;
    }

    public getById(id: string): IAssetCatalogEntity | undefined {
        return this.byId.get(id);
    }

    public listByType(type: AssetType): IAssetCatalogEntity[] {
        return this.byType.get(type) ?? [];
    }

    /** True when the role may equip the asset right now (not redeemable, role allowed). */
    public isEquippableByRole(asset: IAssetCatalogEntity, role: Role): boolean {
        if (!asset.enabled || asset.redeemable) {
            return false;
        }
        return asset.allowedRoles.includes(role);
    }

    /**
     * Returns the lowest-order asset of `type` that `role` may equip, or undefined
     * when the catalog has no matching entry. Used as a fallback when a stored
     * preference becomes invalid (asset removed, role downgraded, etc.).
     */
    public firstEquippable(type: AssetType, role: Role): IAssetCatalogEntity | undefined {
        return this.listByType(type).find((a) => this.isEquippableByRole(a, role));
    }
}

export const assetCatalogCache = new AssetCatalogCacheImpl();
