import type { Rarity, VariantCardEffect } from '../../game/core/Constants';

/**
 * Represents a single variant card preference
 */
export interface IVariantCardPreference {
    cardId: string;
    variantCardId: string;
    rarity: Rarity;
    effect?: VariantCardEffect;
}

/**
 * Represents a user's complete variant card preferences
 */
export interface IUserVariantPreferences {
    userId: string;
    list: IVariantCardPreference[];
}

