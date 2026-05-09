/**
 * defaultCatalog.ts — PR2 (Phase 0.5a)
 *
 * Defines the canonical default cosmetics catalog used by the seed orchestrator.
 * Rarity uses {@link CatalogItemRarity} (see CatalogTypes).
 *
 * KEY RULE: `key` is an opaque, stable string. Storage paths live only in
 * `assets.storageKey`. Never embed CDN paths in keys.
 */

import { CatalogItemRarity } from '../cosmetics/CatalogTypes';
import { Role } from '../utils/RoleUtils';

export { CatalogItemRarity } from '../cosmetics/CatalogTypes';
export { CATALOG_RARITY_PRICE_TIX, DEFAULT_CATALOG_RARITY_PRICE_TIX, getCatalogRarityPriceTix } from '../cosmetics/catalogRarityPricing';

// ---------------------------------------------------------------------------
// Local seed types (aligned with ICatalogItem / catalogItemSchema)
// ---------------------------------------------------------------------------

export interface ICatalogItemSeed {
    key: string;
    slot: 'avatar' | 'cardback' | 'title' | 'banner' | 'background' | 'dice';
    rarity: CatalogItemRarity;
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
    rarity: CatalogItemRarity.Common | CatalogItemRarity.Legendary;
    roleGrants: Role[];
}

interface AvatarMeta {
    key: string;
    storageKey: string;
    label: string;
    rarity: CatalogItemRarity.Common | CatalogItemRarity.Legendary;
    roleGrants: Role[];
}

const AVATAR_META: AvatarMeta[] = [
    {
        key: 'avatar.common.115_tfc',
        storageKey: 'avatar/common/115_tfc/avatar.webp',
        label: '115 TFC',
        rarity: CatalogItemRarity.Common,
        roleGrants: COMMON_ROLES,
    },
    {
        key: 'avatar.common.190_tfc',
        storageKey: 'avatar/common/190_tfc/avatar.webp',
        label: '190 TFC',
        rarity: CatalogItemRarity.Common,
        roleGrants: COMMON_ROLES,
    },
    {
        key: 'avatar.common.90_ink',
        storageKey: 'avatar/common/90_ink/avatar.webp',
        label: '90 INK',
        rarity: CatalogItemRarity.Common,
        roleGrants: COMMON_ROLES,
    },
    {
        key: 'avatar.common.3_urs',
        storageKey: 'avatar/common/3_urs/avatar.webp',
        label: '3 URS',
        rarity: CatalogItemRarity.Common,
        roleGrants: COMMON_ROLES,
    },
    {
        key: 'avatar.common.22_rof',
        storageKey: 'avatar/common/22_rof/avatar.webp',
        label: '22 ROF',
        rarity: CatalogItemRarity.Common,
        roleGrants: COMMON_ROLES,
    },
    {
        key: 'avatar.common.93_ssk',
        storageKey: 'avatar/common/93_ssk/avatar.webp',
        label: '93 SSK',
        rarity: CatalogItemRarity.Common,
        roleGrants: COMMON_ROLES,
    },
    {
        key: 'avatar.common.107_urs',
        storageKey: 'avatar/common/107_urs/avatar.webp',
        label: '107 URS',
        rarity: CatalogItemRarity.Common,
        roleGrants: COMMON_ROLES,
    },
    {
        key: 'avatar.common.20_urs',
        storageKey: 'avatar/common/20_urs/avatar.webp',
        label: '20 URS',
        rarity: CatalogItemRarity.Common,
        roleGrants: COMMON_ROLES,
    },
    {
        key: 'avatar.common.77_ssk',
        storageKey: 'avatar/common/77_ssk/avatar.webp',
        label: '77 SSK',
        rarity: CatalogItemRarity.Common,
        roleGrants: COMMON_ROLES,
    },
    {
        key: 'avatar.common.26_rof',
        storageKey: 'avatar/common/26_rof/avatar.webp',
        label: '26 ROF',
        rarity: CatalogItemRarity.Common,
        roleGrants: COMMON_ROLES,
    },
    {
        key: 'avatar.common.109_ssk',
        storageKey: 'avatar/common/109_ssk/avatar.webp',
        label: '109 SSK',
        rarity: CatalogItemRarity.Common,
        roleGrants: COMMON_ROLES,
    },
    {
        key: 'avatar.common.143_fab',
        storageKey: 'avatar/common/143_fab/avatar.webp',
        label: '143 FAB',
        rarity: CatalogItemRarity.Common,
        roleGrants: COMMON_ROLES,
    },
];

const CARDBACK_META: CardbackMeta[] = [
    {
        key: 'cardback.default',
        storageKey: 'cardback/default/lorcana.webp',
        label: 'Default',
        rarity: CatalogItemRarity.Common,
        roleGrants: COMMON_ROLES,
    },
    {
        key: 'cardback.reverse',
        storageKey: 'cardback/default/lorcana-reverse.webp',
        label: 'Reverse',
        rarity: CatalogItemRarity.Common,
        roleGrants: COMMON_ROLES,
    },
    {
        key: 'cardback.reign-of-the-jaffar',
        storageKey: 'cardback/set/rof.webp',
        label: 'Reign of the Jaffar',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'cardback.azurite-sea',
        storageKey: 'cardback/set/azs.webp',
        label: 'Azurite Sea',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'cardback.ursula-returns',
        storageKey: 'cardback/set/urs.webp',
        label: 'Ursula returns',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'cardback.whispers-in-the-well',
        storageKey: 'cardback/set/whi.webp',
        label: 'Whispers in the Well',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'cardback.winterspell',
        storageKey: 'cardback/set/wsp.webp',
        label: 'Winterspell',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
    },
];

// ---------------------------------------------------------------------------
// Builder
// ---------------------------------------------------------------------------

/**
 * Builds the full default catalog (40 avatar + 7 cardback + 3 placeholder
 * items for non-image slots). Idempotent: the seed script upserts by `key`.
 */
export function buildDefaultCatalog(now: string = new Date().toISOString()): ICatalogItemSeed[] {
    const items: ICatalogItemSeed[] = [];

    // Common avatars
    AVATAR_META.forEach((av, idx) => {
        items.push({
            key: av.key,
            slot: 'avatar',
            rarity: av.rarity,
            tags: ['avatar'],
            assets: { storageKey: av.storageKey, label: av.label },
            enabled: true,
            roleGrants: av.roleGrants,
            displayOrder: idx + 1,
            createdAt: now,
        });
    });

    // Legendary avatars (1–28)
    for (let i = 1; i <= 28; i++) {
        const padded = String(i).padStart(3, '0');
        items.push({
            key: `avatar.legendary.${padded}`,
            slot: 'avatar',
            rarity: CatalogItemRarity.Legendary,
            tags: ['avatar', 'premium'],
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

    // Cardback
    CARDBACK_META.forEach((cb, idx) => {
        const tags = ['cardback'];
        if (cb.rarity === CatalogItemRarity.Legendary) {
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
        rarity: CatalogItemRarity.Common,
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
        rarity: CatalogItemRarity.Common,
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
        rarity: CatalogItemRarity.Common,
        tags: ['placeholder'],
        assets: { label: 'Classic' },
        enabled: true,
        roleGrants: COMMON_ROLES,
        displayOrder: 1,
        createdAt: now,
    });

    return items;
}

