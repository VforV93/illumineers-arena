/**
 * In-memory snapshot of `CATALOG_rarityPrices`, refreshed with the catalog at
 * boot and after admin mutations — same lifecycle as {@link catalogCache}.
 */

import type { ICatalogRarityPriceRow } from './CatalogTypes';
import type { CatalogItemRarity } from './CatalogTypes';
import { DEFAULT_CATALOG_RARITY_PRICE_TIX } from './catalogRarityDefaults';
import { getMongoDbServiceAsync } from '../services/MongoDBService';
import { logger } from '../logger';

class CatalogRarityPriceCacheImpl {
    /** Explicit DB row: `number` = shop price, `null` = not sold (e.g. Iconic). */
    private byRarity = new Map<CatalogItemRarity, number | null>();
    private loaded = false;

    public async refreshAsync(): Promise<void> {
        const dbService = await getMongoDbServiceAsync();
        if (!dbService) {
            return;
        }

        const rows = await dbService.listCatalogRarityPricesAsync();
        const map = new Map<CatalogItemRarity, number | null>();
        for (const row of rows) {
            map.set(row.rarity, row.priceTix);
        }

        this.byRarity = map;
        this.loaded = true;
        logger.info(`CatalogRarityPriceCache: loaded ${rows.length} rarity price rows`);
    }

    public isLoaded(): boolean {
        return this.loaded;
    }

    /**
     * Effective shop price for `rarity`. Uses DB when loaded and a row exists;
     * otherwise falls back to {@link DEFAULT_CATALOG_RARITY_PRICE_TIX}.
     * Returns undefined when the item is not sold for Tix (`priceTix: null` in DB).
     */
    public getPriceTix(rarity: CatalogItemRarity): number | undefined {
        if (this.loaded) {
            const v = this.byRarity.get(rarity);
            if (v !== undefined) {
                return v === null ? undefined : v;
            }
        }
        return DEFAULT_CATALOG_RARITY_PRICE_TIX[rarity];
    }

    /** Mongo rows only (may be incomplete until seed). */
    public listRowsFromCache(): ICatalogRarityPriceRow[] {
        const out: ICatalogRarityPriceRow[] = [];
        for (const [rarity, priceTix] of this.byRarity.entries()) {
            out.push({ rarity, priceTix });
        }
        return out.sort((a, b) => String(a.rarity).localeCompare(String(b.rarity)));
    }

    /** Test-only — inject snapshot without Mongo. */
    public _replaceForTesting(rows: ICatalogRarityPriceRow[] | null): void {
        if (rows === null) {
            this.byRarity = new Map();
            this.loaded = false;
            return;
        }
        const map = new Map<CatalogItemRarity, number | null>();
        for (const row of rows) {
            map.set(row.rarity, row.priceTix);
        }
        this.byRarity = map;
        this.loaded = true;
    }
}

export const catalogRarityPriceCache = new CatalogRarityPriceCacheImpl();
