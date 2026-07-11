import type { CardDataGetter } from '../cardData/CardDataGetter';
import { cards, overrideNotImplementedCards } from '../../game/cards/Index';
import type { ISetCode, ICardDataJson, IConstructedLegalityCardMap } from '../cardData/CardDataInterfaces';
import type { InkColor } from '../../game/core/Constants';
import type { CardType } from '../../game/core/Constants';
import * as EnumHelpers from '../../game/core/utils/EnumHelpers';
import type { IDeckValidationFailures } from './DeckInterfaces';
import { DeckValidationFailureReason, type IDecklistInternal, type ILorcanaDbFormatCardEntry } from './DeckInterfaces';
import { LorcanaGameFormat } from '../../LorcanaGameFormat';
import { Card } from '../../game/core/card/Card';
import * as Helpers from '../../game/core/utils/Helpers';

enum LorcanaSet {
    TFC = 'tfc',
    ROF = 'rof',
    INK = 'ink',
    URS = 'urs',
    SSK = 'ssk',
    AZS = 'azs',
    ARI = 'ari',
    JAF = 'jaf',
    FAB = 'fab',
    WHI = 'whi',
    WSP = 'wsp',
    WIL = 'wil',
    ATV = 'atv',
}

enum LorcanaRotationBlock {
    Block0,
    BlockA,
    BlockB
}

const rotationBlocks = new Map<LorcanaRotationBlock, Set<LorcanaSet>>([
    [LorcanaRotationBlock.Block0, new Set([LorcanaSet.TFC, LorcanaSet.ROF, LorcanaSet.INK, LorcanaSet.URS])],
    [LorcanaRotationBlock.BlockA, new Set([LorcanaSet.SSK, LorcanaSet.AZS, LorcanaSet.ARI, LorcanaSet.JAF, LorcanaSet.FAB, LorcanaSet.WHI, LorcanaSet.WSP, LorcanaSet.WIL, LorcanaSet.ATV])],
    [LorcanaRotationBlock.BlockB, new Set([])],
]);

// // Infinity: LorcanaSet.TFC, LorcanaSet.ROF, LorcanaSet.INK, LorcanaSet.URS,
// const legalSets = [LorcanaSet.SSK, LorcanaSet.AZS, LorcanaSet.ARI, LorcanaSet.JAF, LorcanaSet.FAB, LorcanaSet.WHI];

const legalBlocksForFormat = new Map<LorcanaGameFormat, Set<LorcanaRotationBlock>>([
    [LorcanaGameFormat.Core, new Set([LorcanaRotationBlock.BlockA])],
    [LorcanaGameFormat.Infinity, new Set([LorcanaRotationBlock.Block0, LorcanaRotationBlock.BlockA])],
    // [LorcanaGameFormat.NextSetPreview, new Set([LorcanaRotationBlock.BlockA, LorcanaRotationBlock.BlockB])],
]);

const bannedCoreCards = new Set([]);
const bannedInfinityCards = new Set(['149_ROF']);

const bannedCardsPerFormat = new Map<LorcanaGameFormat, Set<string>>([
    [LorcanaGameFormat.Core, bannedCoreCards],
    [LorcanaGameFormat.Infinity, bannedInfinityCards],
    [LorcanaGameFormat.NextSetPreview, bannedCoreCards]
]);

const maxCopiesOfCards = new Map([
    ['4a_INK', 99],  // Dalmatian Puppy - Tail Wagger
    ['44_ARI', 2],  // The Glass Slipper
    ['167_AZS', 99]  // Microbots
]);

interface ICardCheckData {
    set_id: ISetCode;
    name_and_subtitle: string;
    type: CardType;
    ink_colors: InkColor[];
    set: LorcanaSet;
    implemented: boolean;
    max_copies_of_card_override?: number;
    legalFormats: Set<LorcanaGameFormat>;
}

export interface ICardSummary {
    id: string;
    set_id: ISetCode;
    types: string;
    name_and_subtitle: string;
    ink_colors: InkColor[];
}

export class DeckValidator {
    private readonly cardData: Map<string, ICardCheckData>;
    private readonly setCodeToId: Map<string, string>;

    public static async createAsync(cardDataGetter: CardDataGetter): Promise<DeckValidator> {
        const allCardsData = await Promise.all(
            cardDataGetter.cardIds.map((cardId) => cardDataGetter.getCardAsync(cardId))
        );

        return new DeckValidator(allCardsData, cardDataGetter.setCodeMap, cardDataGetter.constructedLegalityCardMap);
    }

    private static legalFormatsForCard(
        cardData: ICardDataJson,
        formatToSetMap: Map<LorcanaGameFormat, Set<LorcanaSet>>,
        setCodes: LorcanaSet[]
    ): Set<LorcanaGameFormat> {
        const legalFormats = new Set<LorcanaGameFormat>();
        // const sets = cardData.setCodes
        //     ? cardData.setCodes.map((code) => EnumHelpers.checkConvertToEnum(code.set, LorcanaSet)[0])
        //     : [EnumHelpers.checkConvertToEnum(cardData.set_id.set, LorcanaSet)[0]];

        for (const [format, legalSets] of formatToSetMap) {
            const hasSetCodeFromLegalSet = setCodes.some((set) => legalSets.has(set));

            if (hasSetCodeFromLegalSet) {
                legalFormats.add(format);
            }
        }

        return legalFormats;
    }

    private constructor(allCardsData: ICardDataJson[], setCodeToId: Map<string, string>, constructedLegalityCardMap: IConstructedLegalityCardMap) {
        const implementedCardIds = new Set(cards.keys());
        const overrideNotImplementedCardIds = new Set(overrideNotImplementedCards.keys());
        const formatToSetsMap = Helpers.mapValues(legalBlocksForFormat, (blocks) =>
            Helpers.reduceSet(blocks, new Set<LorcanaSet>(), (acc, block) =>
                Helpers.setUnion(acc, rotationBlocks.get(block))
            )
        );

        this.cardData = new Map<string, ICardCheckData>();
        this.setCodeToId = setCodeToId;

        for (const cardData of allCardsData) {
            const cardCheckData: ICardCheckData = {
                set_id: cardData.set_id,
                name_and_subtitle: `${cardData.name}${cardData.subtitle ? `, ${cardData.subtitle}` : ''}`,
                type: Card.buildTypeFromPrinted(cardData.type),
                set: EnumHelpers.checkConvertToEnum(cardData.set_id.set, LorcanaSet)[0],
                ink_colors: cardData.ink_colors,
                // banned: bannedCards.has(cardData.id),
                implemented: !overrideNotImplementedCardIds.has(cardData.id) && (!Card.checkHasNonKeywordRulesText(cardData) || implementedCardIds.has(cardData.id)),
                max_copies_of_card_override: maxCopiesOfCards.get(cardData.id) as number | undefined,
                legalFormats: DeckValidator.legalFormatsForCard(cardData, formatToSetsMap, this.getSetCodes(cardData, constructedLegalityCardMap)),
            };

            this.cardData.set(cardData.id, cardCheckData);
        }
    }

    private getSetCodes(cardData: ICardDataJson, constructedLegalityCardMap: IConstructedLegalityCardMap): LorcanaSet[] {
        const constructedLegalityCardMapEntry = constructedLegalityCardMap.get(cardData.internal_name);
        const set = EnumHelpers.checkConvertToEnum(cardData.set_id.set, LorcanaSet)[0];

        const reprintSets = constructedLegalityCardMapEntry?.ids.map((id) => {
            const setCode = id.split('_')[1]?.toLowerCase();
            return EnumHelpers.checkConvertToEnum(setCode, LorcanaSet)[0];
        }) ?? [];

        return [...new Set([set, ...reprintSets])] as LorcanaSet[];
    }

    private getCardsByImplementedFilter(
        predicate: (cardData: ICardCheckData) => boolean
    ): ICardSummary[] {
        const result: ICardSummary[] = [];
        for (const [card_id, cardData] of this.cardData) {
            if (predicate(cardData)) {
                result.push({ id: card_id, set_id: cardData.set_id, types: cardData.type, name_and_subtitle: cardData.name_and_subtitle, ink_colors: cardData.ink_colors });
            }
        }
        result.sort((a, b) => a.set_id.set.localeCompare(b.set_id.set) || a.name_and_subtitle.localeCompare(b.name_and_subtitle));
        return result;
    }

    public getUnimplementedCards(): ICardSummary[] {
        return this.getCardsByImplementedFilter((cardData) => !cardData.implemented);
    }

    public getImplementedCards(): ICardSummary[] {
        return this.getCardsByImplementedFilter((cardData) => cardData.implemented);
    }

    public getInkColorsInDeck(deck: IDecklistInternal): string[] {
        const inkSet = new Set<string>();
        for (const entry of deck.deck) {
            const cardCheckData = this.cardData.get(entry.id);
            if (cardCheckData) {
                for (const color of cardCheckData.ink_colors) {
                    inkSet.add(color as string);
                }
            }
        }
        return Array.from(inkSet);
    }

    public getMinimumDeckSize(format: LorcanaGameFormat): number {
        switch (format) {
            case LorcanaGameFormat.Core:
                return 60;
            case LorcanaGameFormat.Infinity:
                return 60;
            case LorcanaGameFormat.NextSetPreview:
                return 60;
            default:
                throw new Error(`Unexpected format: ${format}`);
        }
    }

    public getUnimplementedCardsInDeck(deck: IDecklistInternal): { id: string; name: string }[] {
        if (!deck) {
            return [];
        }
        const deckCards: ILorcanaDbFormatCardEntry[] = [...deck.deck];
        const unimplemented: { id: string; name: string }[] = [];

        // check other cards
        for (const card of deckCards) {
            const cardData = this.getCardCheckData(card.id);
            if (!cardData.implemented) {
                unimplemented.push({ id: card.id, name: cardData.name_and_subtitle });
            }
        }

        return unimplemented;
    }

    // Validate IDecklistInternal
    public validateInternalDeck(deck: IDecklistInternal, format: LorcanaGameFormat): IDeckValidationFailures {
        // Basic structure check (internal decks have mandatory deck)
        if (!deck || !deck.deck || deck.deck.length === 0) {
            return { [DeckValidationFailureReason.InvalidDeckData]: true };
        }
        return this.validateCommonDeck(deck, format);
    }

    private validateCommonDeck(deck: IDecklistInternal, format: LorcanaGameFormat): IDeckValidationFailures {
        try {
            const failures: IDeckValidationFailures = {
                [DeckValidationFailureReason.IllegalInFormat]: [],
                [DeckValidationFailureReason.TooManyCopiesOfCard]: [],
                [DeckValidationFailureReason.UnknownCardId]: [],
            };

            const deckCards: ILorcanaDbFormatCardEntry[] = [...deck.deck];  // TODO: do we need a copy to check this?
            const minDeckSize = this.getMinimumDeckSize(format);
            const decklistCardsCount = this.getTotalCardCount(deckCards);
            const inkColorsInDeck = new Set<InkColor>();

            if (decklistCardsCount < minDeckSize) {
                failures[DeckValidationFailureReason.MinDecklistSizeNotMet] = {
                    minDecklistSize: minDeckSize,
                    actualDecklistSize: decklistCardsCount
                };
            }

            // Validate each card in the deck.
            for (const card of deckCards) {
                const cardData = this.getCardCheckData(card.id);

                if (!cardData) {
                    failures[DeckValidationFailureReason.UnknownCardId].push({ id: card.id });
                    continue;
                }

                for (const ink_color of cardData.ink_colors) {
                    inkColorsInDeck.add(ink_color);
                }

                this.checkFormatLegality(cardData, format, failures);

                if (card.count < 0) {
                    failures[DeckValidationFailureReason.InvalidDeckData] = true;
                }

                this.checkMaxCopiesOfCard(card, cardData, failures);
            }

            if (inkColorsInDeck.size > 2) {
                failures[DeckValidationFailureReason.TooManyInkColors] = {
                    maxInkColors: 2,
                    actualInkColors: inkColorsInDeck.size
                };
            }

            // Remove any failure entries that are empty arrays.
            const failuresCleaned: IDeckValidationFailures = {};
            for (const [key, value] of Object.entries(failures)) {
                if (Array.isArray(value) && value.length === 0) {
                    continue;
                }
                failuresCleaned[key] = value;
            }

            return failuresCleaned;
        } catch (error) {
            console.error(error);
            return { [DeckValidationFailureReason.InvalidDeckData]: true };
        }
    }

    protected checkFormatLegality(cardData: ICardCheckData, format: LorcanaGameFormat, failures: IDeckValidationFailures) {
        const setCode = `${String(cardData.set_id.number)}_${cardData.set_id.set}`;

        if (!cardData.legalFormats.has(format)) {
            failures[DeckValidationFailureReason.IllegalInFormat].push({
                id: cardData.set,
                name: cardData.name_and_subtitle
            });
            return;
        }

        const bannedCards = bannedCardsPerFormat.get(format);
        if (bannedCards.has(this.setCodeToId.get(setCode))) {
            failures[DeckValidationFailureReason.IllegalInFormat].push({
                id: cardData.set,
                name: cardData.name_and_subtitle
            });
        }
    }

    protected checkMaxCopiesOfCard(card: ILorcanaDbFormatCardEntry, cardData: ICardCheckData, failures: IDeckValidationFailures) {
        const maxCount = cardData.max_copies_of_card_override ?? 4;

        if (card.count > maxCount) {
            failures[DeckValidationFailureReason.TooManyCopiesOfCard].push({
                card: { id: card.id, name: cardData.name_and_subtitle },
                maxCopies: maxCount,
                actualCopies: card.count
            });
        }
    }

    private getCardCheckData(set_code: string): ICardCheckData {
        // slightly confusing - the SWUDB format calls the set code the "id" but we use it to mean the numerical card id
        const cardId = set_code; // this.setCodeToId.get(set_code);
        return this.cardData.get(cardId);
    }

    private getTotalCardCount(card_list: ILorcanaDbFormatCardEntry[]): number {
        return card_list.reduce((sum, card) => sum + card.count, 0);
    }
}