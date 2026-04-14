import type { CardType, InkColor, Rarity, VariantCardEffect } from '../../game/core/Constants';

export interface ICardMapEntry {
    id: string;
    name: string;
    subtitle?: string;
    internal_name: string;
    ink_cost: number;
    type: CardType;
}

export type ICardMapJson = ICardMapEntry[];
export type ICardMap = Map<string, ICardMapEntry>;

export interface ISetCode {
    set: string;
    number: number;
}

export interface IConstructedLegalityCardMapEntry {
    id: string;
    internal_name: string;
    ids: string[];
}

export type IConstructedLegalityCardMapJson = IConstructedLegalityCardMapEntry[];
export type IConstructedLegalityCardMap = Map<string, IConstructedLegalityCardMapEntry>;

export interface ICardDataJson {
    variantCardId?: string;
    variantEffect?: VariantCardEffect;
    name: string;
    subtitle?: string;
    type: CardType;
    ink_cost: number;
    ink_convertible: boolean;
    ink_colors: InkColor[];
    strength?: number | null;  //  TODO: remove this when the fields are missing from the jsons
    willpower?: number | null;
    quest_value?: number | null;
    move_cost?: number | null;
    keywords?: string[];
    subtypes?: string[];
    rules_text: string;
    flavor_text: string;
    rarity: Rarity;
    id: string;
    set_id: ISetCode;
    internal_name: string;

    /** Names this card counts as for ALL name-based effects (e.g. targeting, shift) */
    also_known_as?: string[];

    /** Names this card counts as ONLY for Shift targeting */
    also_known_as_for_shift?: string[];
}

interface IVariantCard {
    id: string;
    rarity: string;
    effect: VariantCardEffect;
}

interface ICardVariantsMapEntry {
    id: string;
    variants: IVariantCard[];
}

export type ICardVariantsMapJson = ICardVariantsMapEntry[];
export type ICardVariantsMap = Map<string, ICardVariantsMapEntry>;
