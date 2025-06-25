export interface ICardMapEntry {
    id: string;
    name: string;
    subtitle?: string;
    internal_name: string;
    ink_cost: number;
}

export type ICardMapJson = ICardMapEntry[];
export type ICardMap = Map<string, ICardMapEntry>;

export interface ISetCode {
    set: string;
    number: number;
}

export enum CardType {
    Character = 'character',
    Item = 'item',
    Action = 'action',
    Song = 'song',
}

export enum InkColor {
    Amber = 'amber',
    Amethyst = 'amethyst',
    Emerald = 'emerald',
    Ruby = 'ruby',
    Sapphire = 'sapphire',
    Steel = 'steel',
}

export enum Rarity {
    Common = 'common',
    Uncommon = 'uncommon',
    Rare = 'rare',
    SuperRare = 'super_rare',
    Legendary = 'legendary'
}

export interface ICardDataJson {
    name: string;
    subtitle?: string;
    type: CardType;
    ink_cost: number;
    ink_convertible: boolean;
    ink_colors: InkColor[];
    strength?: number;
    willpower?: number;
    quest_value?: number;
    abilities?: string[];
    subtypes?: string[];
    rules_text: string;
    flavor_text: string;
    rarity: Rarity;
    id: string;
    set_id: ISetCode;
    internal_name: string;
}
