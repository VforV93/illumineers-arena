export interface ILorcanaDbCardEntry {
    id: string;
    count: number;
    type: string;
    variant_card_id?: string;
}

export interface IInternalCardEntry extends ILorcanaDbCardEntry {
    internalName: string;
    cost?: number;
}

export enum ScoreType {
    Draw = 'Draw',
    Win = 'Win',
    Lose = 'Lose'
}

export interface IDecklistInternal {
    deck: IInternalCardEntry[];
    deckID?: string;
}

export interface ICardIdAndName {

    /** SWUDB calls this an "id" but it's a setcode */
    id: string;
    name: string;
}

export enum DeckValidationFailureReason {
    IllegalInFormat = 'illegalInFormat',
    InvalidDeckData = 'invalidDeckData',
    MinDecklistSizeNotMet = 'minDecklistSizeNotMet',
    TooManyCopiesOfCard = 'tooManyCopiesOfCard',
    TooManyInkColors = 'tooManyInkColors',
    UnknownCardId = 'unknownCardId'
}

export interface IDeckValidationFailures {
    [DeckValidationFailureReason.IllegalInFormat]?: ICardIdAndName[];
    [DeckValidationFailureReason.InvalidDeckData]?: boolean;
    [DeckValidationFailureReason.MinDecklistSizeNotMet]?: { minDecklistSize: number; actualDecklistSize: number };
    [DeckValidationFailureReason.TooManyCopiesOfCard]?: { card: ICardIdAndName; maxCopies: number; actualCopies: number }[];
    [DeckValidationFailureReason.TooManyInkColors]?: { maxInkColors: number; actualInkColors: number };
    [DeckValidationFailureReason.UnknownCardId]?: { id: string }[];
}