/**
 * defaultCatalog.ts — PR2 (Phase 0.5a)
 *
 * Defines the canonical default cosmetics catalog used by the seed orchestrator.
 * Rarity uses {@link CatalogItemRarity} (see CatalogTypes).
 *
 * KEY RULE: `key` is an opaque, stable string. Image slots use
 * `assets.storageKey` only (never embed CDN paths in keys). Slot `dice` uses
 * `assets.dice` (no storageKey).
 */

import { CatalogItemRarity } from '../cosmetics/CatalogTypes';
import type { DiceCustomization } from '../services/MongoDBInterfaces';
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
        dice?: DiceCustomization;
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

interface BackgroundMeta {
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
    {
        key: 'avatar.common.43_atv',
        storageKey: 'avatar/common/43_atv/avatar.webp',
        label: '43 ATV',
        rarity: CatalogItemRarity.Common,
        roleGrants: COMMON_ROLES,
    },
    {
        key: 'avatar.common.28_atv',
        storageKey: 'avatar/common/28_atv/avatar.webp',
        label: '28 ATV',
        rarity: CatalogItemRarity.Common,
        roleGrants: COMMON_ROLES,
    },
    {
        key: 'avatar.common.32_atv',
        storageKey: 'avatar/common/32_atv/avatar.webp',
        label: '32 ATV',
        rarity: CatalogItemRarity.Common,
        roleGrants: COMMON_ROLES,
    },
    {
        key: 'avatar.common.39_atv',
        storageKey: 'avatar/common/39_atv/avatar.webp',
        label: '39 ATV',
        rarity: CatalogItemRarity.Common,
        roleGrants: COMMON_ROLES,
    },
    {
        key: 'avatar.common.40_atv',
        storageKey: 'avatar/common/40_atv/avatar.webp',
        label: '40 ATV',
        rarity: CatalogItemRarity.Common,
        roleGrants: COMMON_ROLES,
    },
    {
        key: 'avatar.common.47_atv',
        storageKey: 'avatar/common/47_atv/avatar.webp',
        label: '47 ATV',
        rarity: CatalogItemRarity.Common,
        roleGrants: COMMON_ROLES,
    },
    {
        key: 'avatar.common.89_atv',
        storageKey: 'avatar/common/89_atv/avatar.webp',
        label: '89 ATV',
        rarity: CatalogItemRarity.Common,
        roleGrants: COMMON_ROLES,
    },
    {
        key: 'avatar.common.97_atv',
        storageKey: 'avatar/common/97_atv/avatar.webp',
        label: '97 ATV',
        rarity: CatalogItemRarity.Common,
        roleGrants: COMMON_ROLES,
    },
    {
        key: 'avatar.common.127_atv',
        storageKey: 'avatar/common/127_atv/avatar.webp',
        label: '127 ATV',
        rarity: CatalogItemRarity.Common,
        roleGrants: COMMON_ROLES,
    },
    {
        key: 'avatar.common.192_atv',
        storageKey: 'avatar/common/192_atv/avatar.webp',
        label: '192 ATV',
        rarity: CatalogItemRarity.Common,
        roleGrants: COMMON_ROLES,
    },
    {
        key: 'avatar.legendary.70_tfc',
        storageKey: 'avatar/legendary/70_tfc/avatar.webp',
        label: '70 TFC',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'avatar.legendary.147_tfc',
        storageKey: 'avatar/legendary/147_tfc/avatar.webp',
        label: '147 TFC',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'avatar.legendary.125_rof',
        storageKey: 'avatar/legendary/125_rof/avatar.webp',
        label: '125 ROF',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'avatar.legendary.42_ink',
        storageKey: 'avatar/legendary/42_ink/avatar.webp',
        label: '42 INK',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'avatar.legendary.173_whi',
        storageKey: 'avatar/legendary/173_whi/avatar.webp',
        label: '173 WHI',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'avatar.legendary.59_urs',
        storageKey: 'avatar/legendary/59_urs/avatar.webp',
        label: '59 URS',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'avatar.legendary.150_ssk',
        storageKey: 'avatar/legendary/150_ssk/avatar.webp',
        label: '150 SSK',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'avatar.legendary.142_azs',
        storageKey: 'avatar/legendary/142_azs/avatar.webp',
        label: '142 AZS',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'avatar.legendary.42_tfc',
        storageKey: 'avatar/legendary/42_tfc/avatar.webp',
        label: '42 TFC',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'avatar.legendary.113_tfc',
        storageKey: 'avatar/legendary/113_tfc/avatar.webp',
        label: '113 TFC',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'avatar.legendary.55_whi',
        storageKey: 'avatar/legendary/55_whi/avatar.webp',
        label: '55 WHI',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'avatar.legendary.155_whi',
        storageKey: 'avatar/legendary/155_whi/avatar.webp',
        label: '155 WHI',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'avatar.legendary.49_ssk',
        storageKey: 'avatar/legendary/49_ssk/avatar.webp',
        label: '49 SSK',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'avatar.legendary.73_ari',
        storageKey: 'avatar/legendary/73_ari/avatar.webp',
        label: '73 ARI',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'avatar.legendary.31_ari',
        storageKey: 'avatar/legendary/31_ari/avatar.webp',
        label: '31 ARI',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'avatar.legendary.21_tfc',
        storageKey: 'avatar/legendary/21_tfc/avatar.webp',
        label: '21 TFC',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'avatar.legendary.48_wsp',
        storageKey: 'avatar/legendary/48_wsp/avatar.webp',
        label: '48 WSP',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'avatar.legendary.59_tfc',
        storageKey: 'avatar/legendary/59_tfc/avatar.webp',
        label: '59 TFC',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'avatar.legendary.84_azs',
        storageKey: 'avatar/legendary/84_azs/avatar.webp',
        label: '84 AZS',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'avatar.legendary.111_fab',
        storageKey: 'avatar/legendary/111_fab/avatar.webp',
        label: '111 FAB',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'avatar.legendary.14_ari',
        storageKey: 'avatar/legendary/14_ari/avatar.webp',
        label: '14 ARI',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'avatar.legendary.137_jaf',
        storageKey: 'avatar/legendary/137_jaf/avatar.webp',
        label: '137 JAF',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'avatar.legendary.142_tfc',
        storageKey: 'avatar/legendary/142_tfc/avatar.webp',
        label: '142 TFC',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'avatar.legendary.190_ink',
        storageKey: 'avatar/legendary/190_ink/avatar.webp',
        label: '190 INK',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'avatar.legendary.50_wsp',
        storageKey: 'avatar/legendary/50_wsp/avatar.webp',
        label: '50 WSP',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'avatar.legendary.192_wsp',
        storageKey: 'avatar/legendary/192_wsp/avatar.webp',
        label: '192 WSP',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'avatar.legendary.22_wsp',
        storageKey: 'avatar/legendary/22_wsp/avatar.webp',
        label: '22 WSP',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'avatar.legendary.93_wsp',
        storageKey: 'avatar/legendary/93_wsp/avatar.webp',
        label: '93 WSP',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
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
    {
        key: 'cardback.wilds-unknown',
        storageKey: 'cardback/set/wil.webp',
        label: 'Wilds Unknown',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'cardback.attack-of-the-vine',
        storageKey: 'cardback/set/atv.webp',
        label: 'Attack of the Vine',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'cardback.flowers',
        storageKey: 'cardback/redeemable/flowers.webp',
        label: 'Flowers',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: [],
    },
];

const DICE_META: {
    key: string;
    label: string;
    rarity: CatalogItemRarity.Common | CatalogItemRarity.Legendary;
    roleGrants: Role[];
    dice: DiceCustomization;
}[] = [
    {
        key: 'dice.classic',
        label: 'Classic',
        rarity: CatalogItemRarity.Common,
        roleGrants: COMMON_ROLES,
        dice: { number: false, colorNumber: '#000', colorBackground: ['#ffffff', '#f0f0f0'] },
    },
    {
        key: 'dice.midnight',
        label: 'Midnight',
        rarity: CatalogItemRarity.Common,
        roleGrants: COMMON_ROLES,
        dice: {
            number: false,
            colorNumber: '#f5f5f5',
            colorBackground: ['#1a1a1a', '#2d2d2d'],
        },
    },
    {
        key: 'dice.reign-of-jaffar',
        label: 'Reign of Jaffar',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
        dice: {
            number: true,
            colorNumber: 'rgb(194, 0, 0)',
            colorBackground: ['rgb(240, 149, 89)', 'rgb(219, 88, 36)'],
        },
    },
    {
        key: 'dice.azurite-sea',
        label: 'Azurite Sea',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
        dice: {
            number: true,
            colorNumber: 'rgb(223, 255, 237)',
            colorBackground: ['rgb(50, 100, 72)', 'rgb(116, 185, 154)'],
        },
    },
    {
        key: 'dice.ursula-returns',
        label: 'Ursula Returns',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
        dice: {
            number: true,
            colorNumber: 'rgb(208, 123, 37)',
            colorBackground: ['rgb(118, 60, 193)', '#523677'],
        },
    },
    {
        key: 'dice.whispers-in-the-well',
        label: 'Whispers In The Well',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
        dice: {
            number: true,
            colorNumber: 'rgb(62, 62, 62)',
            colorBackground: ['rgb(79, 255, 135)', 'rgb(25, 186, 116)'],
        },
    },
    {
        key: 'dice.winterspell',
        label: 'Winterspell',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
        dice: {
            number: true,
            colorNumber: 'rgb(38, 175, 249)',
            colorBackground: ['rgb(182, 238, 255)', 'rgb(232, 247, 248)'],
        },
    },
    {
        key: 'dice.wild-unknown',
        label: 'Wild unknown',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
        dice: {
            number: true,
            colorNumber: '#98eb22',
            colorBackground: ['#ff7b01', '#fb4818'],
            customSix: 'lorcana',
        },
    },
    {
        key: 'dice.attack-of-the-vine',
        label: 'Attack of the Vine',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
        dice: {
            number: true,
            colorNumber: '#65ca04',
            colorBackground: ['#2d2058', '#1e1338'],
            customSix: 'lorcana',
        },
    },
];

const BACKGROUND_META: BackgroundMeta[] = [
    {
        key: 'background.default',
        storageKey: 'background/default/default.webp',
        label: 'default',
        rarity: CatalogItemRarity.Common,
        roleGrants: COMMON_ROLES,
    },
    {
        key: 'background.reign-of-the-jaffar',
        storageKey: 'background/set/rof.webp',
        label: 'Reign of the Jaffar',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'background.azurite-sea',
        storageKey: 'background/set/azs.webp',
        label: 'Azurite Sea',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'background.ursula-returns',
        storageKey: 'background/set/urs.webp',
        label: 'Ursula returns',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'background.whispers-in-the-well',
        storageKey: 'background/set/whi.webp',
        label: 'Whispers in the Well',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
    },
    {
        key: 'background.attack-of-the-vine',
        storageKey: 'background/set/atv.webp',
        label: 'Attack of the Vine',
        rarity: CatalogItemRarity.Legendary,
        roleGrants: PREMIUM_ROLES,
    },
];

// ---------------------------------------------------------------------------
// Builder
// ---------------------------------------------------------------------------

/**
 * Builds the full default catalog (avatars, cardbacks, backgrounds, dice skins,
 * title/banner placeholders). Idempotent: the seed script upserts by `key`.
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

    // Background
    BACKGROUND_META.forEach((bg, idx) => {
        const tags = ['background'];
        if (bg.rarity === CatalogItemRarity.Legendary) {
            tags.push('premium');
        }
        items.push({
            key: bg.key,
            slot: 'background',
            rarity: bg.rarity,
            tags,
            assets: {
                storageKey: bg.storageKey,
                label: bg.label,
            },
            enabled: true,
            roleGrants: bg.roleGrants,
            displayOrder: idx + 1,
            createdAt: now,
        });
    });

    // Dice (data-driven appearance in `assets.dice`, no storageKey)
    DICE_META.forEach((d, idx) => {
        const tags = ['dice'];
        if (d.rarity === CatalogItemRarity.Legendary) {
            tags.push('premium');
        }
        items.push({
            key: d.key,
            slot: 'dice',
            rarity: d.rarity,
            tags,
            assets: {
                label: d.label,
                dice: d.dice,
            },
            enabled: true,
            roleGrants: d.roleGrants,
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

    return items;
}

