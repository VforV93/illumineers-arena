/**
 * defaultCatalog.ts — PR2 (Phase 0.5a)
 *
 * Defines the canonical default cosmetics catalog used by the seed orchestrator.
 * The formal ICatalogItem Zod type ships in PR3; this file uses a local seed
 * interface so it stays self-contained and import-free.
 *
 * KEY RULE: `key` is an opaque, stable string. Storage paths live only in
 * `assets.storageKey`. Never embed CDN paths in keys.
 */

import type { IAssetCatalogEntity } from '../services/MongoDBInterfaces';
import { Role } from '../utils/RoleUtils';

// ---------------------------------------------------------------------------
// Local seed types (formal ICatalogItem ships in PR3)
// ---------------------------------------------------------------------------

export interface ICatalogItemSeed {
    key: string;
    slot: 'avatar' | 'cardback' | 'title' | 'banner' | 'background' | 'dice';
    rarity: 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';
    tags: string[];
    assets: {
        storageKey?: string;
        label?: string;
    };
    enabled: boolean;
    roleGrants?: Role[];
    displayOrder?: number;
    createdAt: string;
}

// ---------------------------------------------------------------------------
// Role sets — mirror defaultAssetsCatalog.ts for dual-write parity
// ---------------------------------------------------------------------------

const COMMON_ROLES: Role[] = [
    Role.Common,
    Role.Legendary,
    Role.Enchanted,
    Role.Iconic,
    Role.SuperMod,
    Role.Bot,
];

const PREMIUM_ROLES: Role[] = [
    Role.Legendary,
    Role.Enchanted,
    Role.Iconic,
    Role.SuperMod,
    Role.Bot,
];

// ---------------------------------------------------------------------------
// Cardback metadata
// ---------------------------------------------------------------------------

interface CardbackMeta {
    key: string;
    storageKey: string;
    label: string;
    rarity: 'common' | 'legendary';
    roleGrants: Role[];
}

const CARDBACK_META: CardbackMeta[] = [
    {
        key: 'cardback.default',
        storageKey: 'cardbacks/card-back-1.webp',
        label: 'Default',
        rarity: 'common',
        roleGrants: COMMON_ROLES,
    },
    {
        key: 'cardback.reverse',
        storageKey: 'cardbacks/card-back-2.webp',
        label: 'Reverse',
        rarity: 'legendary',
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'cardback.reign-of-the-jaffar',
        storageKey: 'cardbacks/card-back-3.webp',
        label: 'Reign of the Jaffar',
        rarity: 'legendary',
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'cardback.azurite-sea',
        storageKey: 'cardbacks/card-back-4.webp',
        label: 'Azurite Sea',
        rarity: 'legendary',
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'cardback.ursula-returns',
        storageKey: 'cardbacks/card-back-5.webp',
        label: 'Ursula returns',
        rarity: 'legendary',
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'cardback.whispers-in-the-well',
        storageKey: 'cardbacks/card-back-6.webp',
        label: 'Whispers in the Well',
        rarity: 'legendary',
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'cardback.winterspell',
        storageKey: 'cardbacks/card-back-7.webp',
        label: 'Winterspell',
        rarity: 'legendary',
        roleGrants: PREMIUM_ROLES,
    },
];

// ---------------------------------------------------------------------------
// Builder
// ---------------------------------------------------------------------------

/**
 * Builds the full default catalog (40 avatars + 7 cardbacks + 3 placeholder
 * items for non-image slots). Idempotent: the seed script upserts by `key`.
 */
export function buildDefaultCatalog(now: string = new Date().toISOString()): ICatalogItemSeed[] {
    const items: ICatalogItemSeed[] = [];

    // Common avatars (1–12)
    for (let i = 1; i <= 12; i++) {
        const padded = String(i).padStart(3, '0');
        items.push({
            key: `avatar.common.${padded}`,
            slot: 'avatar',
            rarity: 'common',
            tags: ['legacy', 'avatar'],
            assets: {
                storageKey: `avatar/common/profile-${i}.webp`,
                label: `Common Avatar ${i}`,
            },
            enabled: true,
            roleGrants: COMMON_ROLES,
            displayOrder: i,
            createdAt: now,
        });
    }

    // Legendary avatars (1–28)
    for (let i = 1; i <= 28; i++) {
        const padded = String(i).padStart(3, '0');
        items.push({
            key: `avatar.legendary.${padded}`,
            slot: 'avatar',
            rarity: 'legendary',
            tags: ['legacy', 'avatar', 'premium'],
            assets: {
                storageKey: `avatar/legendary/profile-${i}.webp`,
                label: `Legendary Avatar ${i}`,
            },
            enabled: true,
            roleGrants: PREMIUM_ROLES,
            displayOrder: 12 + i,
            createdAt: now,
        });
    }

    // Cardbacks
    CARDBACK_META.forEach((cb, idx) => {
        const tags = ['legacy', 'cardback'];
        if (cb.rarity === 'legendary') {
            tags.push('premium');
        }
        items.push({
            key: cb.key,
            slot: 'cardback',
            rarity: cb.rarity,
            tags,
            assets: {
                storageKey: cb.storageKey,
                label: cb.label,
            },
            enabled: true,
            roleGrants: cb.roleGrants,
            displayOrder: idx + 1,
            createdAt: now,
        });
    });

    // Placeholder non-image slots (dev/QA scaffolding)
    items.push({
        key: 'title.welcome',
        slot: 'title',
        rarity: 'common',
        tags: ['placeholder'],
        assets: { label: 'Welcome' },
        enabled: true,
        roleGrants: COMMON_ROLES,
        displayOrder: 1,
        createdAt: now,
    });
    items.push({
        key: 'banner.starter',
        slot: 'banner',
        rarity: 'common',
        tags: ['placeholder'],
        assets: { label: 'Starter' },
        enabled: true,
        roleGrants: COMMON_ROLES,
        displayOrder: 1,
        createdAt: now,
    });
    items.push({
        key: 'dice.classic',
        slot: 'dice',
        rarity: 'common',
        tags: ['placeholder'],
        assets: { label: 'Classic' },
        enabled: true,
        roleGrants: COMMON_ROLES,
        displayOrder: 1,
        createdAt: now,
    });

    return items;
}

// ---------------------------------------------------------------------------
// Legacy translator (dual-write path — deleted in PR3)
// ---------------------------------------------------------------------------

/**
 * Translates new-catalog seeds into legacy IAssetCatalogEntity rows for the
 * dual-write branch that keeps the existing app running during the rename
 * window (PR2 → PR3).
 *
 * Translation rules:
 * - Skip slots other than 'avatar' and 'cardback' (no legacy representation).
 * - legacy `id`  = `assets.storageKey`
 * - legacy `type` = 'profile' if slot === 'avatar' else 'cardback'
 * - legacy `order` = `displayOrder ?? 0`
 * - legacy `allowedRoles` = `roleGrants ?? []`
 * - legacy `redeemable: false`, `enabled: true`
 */
export function toLegacyAssetEntries(seeds: ICatalogItemSeed[]): IAssetCatalogEntity[] {
    const entries: IAssetCatalogEntity[] = [];

    for (const seed of seeds) {
        if (seed.slot !== 'avatar' && seed.slot !== 'cardback') {
            continue;
        }
        const storageKey = seed.assets.storageKey;
        if (!storageKey) {
            // No storage key → no legacy identity; skip.
            continue;
        }
        entries.push({
            id: storageKey,
            type: seed.slot === 'avatar' ? 'profile' : 'cardback',
            order: seed.displayOrder ?? 0,
            storageKey,
            label: seed.assets.label,
            allowedRoles: seed.roleGrants ?? [],
            redeemable: false,
            enabled: true,
            createdAt: seed.createdAt,
        });
    }

    return entries;
}
