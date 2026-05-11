/**
 * defaultShopRotation.ts — PR2 (Phase 0.5a)
 *
 * Dev-seed fixture for the SHOP_rotations collection. Used only by the seed
 * orchestrator; never auto-loaded in production.
 *
 * Item `priceTix` values follow each catalog row's rarity via
 * `getCatalogRarityPriceTix` (server/cosmetics/catalogRarityPricing.ts).
 */

import { buildDefaultCatalog, type ICatalogItemSeed } from './defaultCatalog';
import { getCatalogRarityPriceTix } from '../cosmetics/catalogRarityPricing';

// ---------------------------------------------------------------------------
// Local seed types (formal IShopRotation Zod type ships in PR4)
// ---------------------------------------------------------------------------

export interface IShopRotationItemSeed {
    itemKey: string;
    priceTix: number;
    perUserLimit: number;
    totalLimit?: number;
    soldCount: number;
}

export interface IShopRotationSeed {
    rotationId: string;
    version: number;
    isActive: boolean;
    startsAt: string;
    endsAt: string;
    segments: {
        featured: string[];
        standard: string[];
        premium: string[];
    };
    items: IShopRotationItemSeed[];
    createdAt: string;
    updatedAt: string;
}

// ---------------------------------------------------------------------------
// Builder
// ---------------------------------------------------------------------------

function priceTixForCatalogKey(catalogByKey: Map<string, ICatalogItemSeed>, itemKey: string): number {
    const row = catalogByKey.get(itemKey);
    if (!row) {
        throw new Error(`defaultShopRotation: unknown catalog key "${itemKey}"`);
    }
    const price = getCatalogRarityPriceTix(row.rarity);
    if (price === undefined) {
        throw new Error(
            `defaultShopRotation: no default Tix price for rarity ${String(row.rarity)} (${itemKey}); Iconic is shop-excluded`
        );
    }
    return price;
}

/** Monday 00:00:00.000 UTC of the week that contains `d` (week = Mon–Sun). */
function startOfUtcWeekMonday(d: Date): Date {
    const midnightUtc = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
    const dow = new Date(midnightUtc).getUTCDay(); // 0 Sun … 6 Sat
    const daysFromMonday = dow === 0 ? 6 : dow - 1;
    return new Date(midnightUtc - daysFromMonday * 24 * 60 * 60 * 1000);
}

/** Instant after the last moment of Sunday UTC (exclusive `endsAt` for shop window checks). */
function endOfUtcWeekSundayExclusive(d: Date): Date {
    const monday = startOfUtcWeekMonday(d);
    return new Date(monday.getTime() + 7 * 24 * 60 * 60 * 1000);
}

/**
 * Builds one dev rotation with:
 * - rotationId: 'dev:default'
 * - Window: current UTC calendar week Mon 00:00 → next Mon 00:00 (exclusive), so uploading
 *   mid-week still yields a full Mon–Sun window that includes `now`.
 * - 3 items priced from catalog rarity → see CATALOG_RARITY_PRICE_TIX
 */
export function buildDefaultShopRotation(now: Date = new Date()): IShopRotationSeed {
    const nowIso = now.toISOString();

    const startsAt = startOfUtcWeekMonday(now).toISOString();
    const endsAt = endOfUtcWeekSundayExclusive(now).toISOString();

    const catalogRows = buildDefaultCatalog(nowIso);
    const catalogByKey = new Map(catalogRows.map((row) => [row.key, row]));

    const featuredKey = 'cardback.default'; // Common tier
    const standardKey = 'cardback.flowers'; // Legendary
    const premiumKey = 'cardback.whispers-in-the-well'; // Legendary

    const keys = [featuredKey, standardKey, premiumKey];

    return {
        rotationId: 'dev:default',
        version: 1,
        isActive: true,
        startsAt,
        endsAt,
        segments: {
            featured: [featuredKey],
            standard: [standardKey],
            premium: [premiumKey],
        },
        items: keys.map((itemKey) => ({
            itemKey,
            priceTix: priceTixForCatalogKey(catalogByKey, itemKey),
            perUserLimit: 1,
            soldCount: 0,
        })),
        createdAt: nowIso,
        updatedAt: nowIso,
    };
}
