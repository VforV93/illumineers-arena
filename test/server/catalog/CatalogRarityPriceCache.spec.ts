/**
 * CatalogRarityPriceCache.spec.ts
 */

import { catalogRarityPriceCache } from '../../../server/cosmetics/CatalogRarityPriceCache';
import { CatalogItemRarity } from '../../../server/cosmetics/CatalogTypes';

describe('CatalogRarityPriceCache', () => {
    beforeEach(() => {
        catalogRarityPriceCache._replaceForTesting(null);
    });

    it('falls back to code defaults when cache is not loaded', () => {
        expect(catalogRarityPriceCache.getPriceTix(CatalogItemRarity.Common)).toBe(30);
        expect(catalogRarityPriceCache.getPriceTix(CatalogItemRarity.Enchanted)).toBe(800);
        expect(catalogRarityPriceCache.getPriceTix(CatalogItemRarity.Iconic)).toBeUndefined();
    });

    it('uses Mongo-backed rows when loaded', () => {
        catalogRarityPriceCache._replaceForTesting([
            { rarity: CatalogItemRarity.Common, priceTix: 42 },
        ]);
        expect(catalogRarityPriceCache.getPriceTix(CatalogItemRarity.Common)).toBe(42);
    });

    it('treats null priceTix as not sold', () => {
        catalogRarityPriceCache._replaceForTesting([
            { rarity: CatalogItemRarity.Iconic, priceTix: null },
        ]);
        expect(catalogRarityPriceCache.getPriceTix(CatalogItemRarity.Iconic)).toBeUndefined();
    });

    it('falls back per-rarity when loaded but a rarity has no row', () => {
        catalogRarityPriceCache._replaceForTesting([]);
        expect(catalogRarityPriceCache.getPriceTix(CatalogItemRarity.Rare)).toBe(100);
    });
});
