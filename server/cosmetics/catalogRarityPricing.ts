/**
 * Public API for effective Tix prices by cosmetics rarity.
 * Authoritative rows live in Mongo (`CATALOG_rarityPrices`) and are cached in
 * {@link catalogRarityPriceCache}.
 */

import type { CatalogItemRarity } from './CatalogTypes';
import { catalogRarityPriceCache } from './CatalogRarityPriceCache';

export { DEFAULT_CATALOG_RARITY_PRICE_TIX } from './catalogRarityDefaults';

/** @deprecated Prefer {@link DEFAULT_CATALOG_RARITY_PRICE_TIX} — alias for seeds/tests */
export { DEFAULT_CATALOG_RARITY_PRICE_TIX as CATALOG_RARITY_PRICE_TIX } from './catalogRarityDefaults';

export { catalogRarityPriceCache };

export function getCatalogRarityPriceTix(rarity: CatalogItemRarity): number | undefined {
    return catalogRarityPriceCache.getPriceTix(rarity);
}
