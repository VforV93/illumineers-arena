/**
 * defaultShopRotation.ts — PR2 (Phase 0.5a)
 *
 * Dev-seed fixture for the SHOP_rotations collection. Used only by the seed
 * orchestrator; never auto-loaded in production.
 */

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

/**
 * Builds one dev rotation with:
 * - rotationId: 'dev:default'
 * - Window: now - 1h → now + 30d (immediately active)
 * - 3 items at mixed price points to exercise affordability UX
 */
export function buildDefaultShopRotation(now: Date = new Date()): IShopRotationSeed {
    const nowIso = now.toISOString();

    const startsAt = new Date(now.getTime() - 60 * 60 * 1000).toISOString(); // now - 1h
    const endsAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString(); // now + 30d

    const featuredKey = 'cardback.azurite-sea';       // affordable tier (100 Tix)
    const standardKey = 'cardback.reign-of-the-jaffar'; // almost-there tier (500 Tix)
    const premiumKey = 'cardback.whispers-in-the-well'; // premium tier (2000 Tix)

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
        items: [
            {
                itemKey: featuredKey,
                priceTix: 100,
                perUserLimit: 1,
                soldCount: 0,
            },
            {
                itemKey: standardKey,
                priceTix: 500,
                perUserLimit: 1,
                soldCount: 0,
            },
            {
                itemKey: premiumKey,
                priceTix: 2000,
                perUserLimit: 1,
                soldCount: 0,
            },
        ],
        createdAt: nowIso,
        updatedAt: nowIso,
    };
}
