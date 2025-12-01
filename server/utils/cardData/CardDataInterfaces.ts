import type { CardType, InkColor, Rarity } from '../../game/core/Constants';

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

export interface ICardDataJson {
    alternativeArtId?: string;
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
}

export interface IAlternativeArt {
    id: string;
    rarity: string;
}

export interface ICardRarityMapEntry {
    id: string;
    alternativeArts: IAlternativeArt[];
}

export type ICardRarityMapJson = ICardRarityMapEntry[];
export type ICardRarityMap = Map<string, ICardRarityMapEntry>;
