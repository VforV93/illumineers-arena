/**
 * Static fallback Tix prices when Mongo has no row for a rarity (bootstrap /
 * tests). Live values are stored in `CATALOG_rarityPrices` and cached via
 * {@link CatalogRarityPriceCache}.
 */

import { CatalogItemRarity } from './CatalogTypes';

/** Default seed + offline fallback (Iconic omitted — no shop price). */
export const DEFAULT_CATALOG_RARITY_PRICE_TIX: Readonly<Partial<Record<CatalogItemRarity, number>>> = {
    [CatalogItemRarity.Common]: 30,
    [CatalogItemRarity.Uncommon]: 50,
    [CatalogItemRarity.Rare]: 100,
    [CatalogItemRarity.SuperRare]: 150,
    [CatalogItemRarity.Legendary]: 300,
    [CatalogItemRarity.Epic]: 500,
    [CatalogItemRarity.Enchanted]: 800,
};
