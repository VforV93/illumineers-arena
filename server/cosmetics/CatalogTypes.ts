/**
 * CatalogTypes.ts — Phase 1 (PR3)
 *
 * Pure-data type definitions for the cosmetics catalog. Replaces the legacy
 * IAssetCatalogEntity/AssetType living in MongoDBInterfaces.ts. PR3b updates
 * all callers and removes the legacy types.
 */

import { z } from 'zod';
import { Role } from '../utils/RoleUtils';

export type Slot = 'avatar' | 'cardback' | 'title' | 'banner' | 'background' | 'dice';

/**
 * In-game 3D dice appearance for slot `dice`. Stored in catalog `assets.dice` and
 * in {@link import("../services/MongoDBInterfaces").UserPreferences UserPreferences.dice}.
 */
export interface IDiceCustomization {
    number: boolean;
    colorNumber: string;
    /** Face gradient stops (order preserved). */
    colorBackground: string[];
    customSix?: string;
}

export const DEFAULT_DICE_CUSTOMIZATION: IDiceCustomization = {
    number: false,
    colorNumber: '#000',
    colorBackground: ['#ffffff', '#f0f0f0'],
};

/**
 * Cosmetics catalog rarity (distinct from Lorcana card print rarities).
 * Stored in Mongo as the enum string value (e.g. `"Common"`).
 */
export enum CatalogItemRarity {
    Common = 'Common',
    Uncommon = 'Uncommon',
    Rare = 'Rare',
    SuperRare = 'SuperRare',
    Legendary = 'Legendary',
    Epic = 'Epic',
    Enchanted = 'Enchanted',
    Iconic = 'Iconic',
}

/**
 * One row per rarity in `CATALOG_rarityPrices`. `priceTix: null` means not sold for Tix.
 */
export interface ICatalogRarityPriceRow {
    rarity: CatalogItemRarity;
    priceTix: number | null;
    updatedAt?: string;
}

export const catalogRarityPriceUpsertBodySchema = z.object({
    priceTix: z.number().int()
        .nonnegative()
        .nullable(),
});

/**
 * Slot-specific render data. Image-based slots (avatar, cardback, banner,
 * background) populate storageKey + label. Title slots use label only.
 * Dice items use `dice` + label (no storageKey).
 */
export interface IAssetVariant {
    storageKey?: string;
    label?: string;
    dice?: IDiceCustomization;
}

const diceCustomizationSchema = z.object({
    number: z.boolean(),
    colorNumber: z.string(),
    colorBackground: z.array(z.string()),
    customSix: z.string().optional(),
});

export interface ICatalogItem {
    _id?: string;

    /** Stable opaque identifier — never embed CDN paths. See PR1 docs on COLLECTION_NAMES. */
    key: string;
    slot: Slot;
    rarity: CatalogItemRarity;
    tags: string[];
    assets: IAssetVariant;
    enabled: boolean;

    /**
     * Roles that auto-grant this item via the read-time reconciliation in
     * PR4's InventoryService. Pure declarative metadata — does NOT gate
     * equippability; canEquip reads inventory ownership only.
     */
    roleGrants?: Role[];
    displayOrder?: number;
    createdAt: string;
    updatedAt?: string;
}

const slotEnum = z.enum(['avatar', 'cardback', 'title', 'banner', 'background', 'dice']);

export const catalogItemSchema = z.object({
    key: z
        .string()
        .min(1)
        .regex(/^[a-z0-9.-]+$/, 'key must be opaque (lowercase letters, digits, dots, dashes only)'),
    slot: slotEnum,
    rarity: z.nativeEnum(CatalogItemRarity),
    tags: z.array(z.string()),
    assets: z.object({
        storageKey: z.string().optional(),
        label: z.string().optional(),
        dice: diceCustomizationSchema.optional(),
    }),
    enabled: z.boolean(),
    roleGrants: z.array(z.nativeEnum(Role)).optional(),
    displayOrder: z
        .number()
        .int()
        .nonnegative()
        .optional(),
    createdAt: z.string(),
    updatedAt: z.string().optional(),
});

export type ICatalogItemInput = z.infer<typeof catalogItemSchema>;
