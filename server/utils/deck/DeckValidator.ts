import type { CardDataGetter } from '../cardData/CardDataGetter';
import { cards, overrideNotImplementedCards } from '../../game/cards/Index';
import type { ISetCode, ICardDataJson, InkColor } from '../cardData/CardDataInterfaces';
import { CardType } from '../cardData/CardDataInterfaces';
import * as EnumHelpers from '../../game/core/utils/EnumHelpers';
import type { IDeckValidationFailures } from './DeckInterfaces';
import { DeckValidationFailureReason, type IDecklistInternal, type ILorcanaDbCardEntry } from './DeckInterfaces';
import { LorcanaGameFormat } from '../../LorcanaGameFormat';

enum LorcanaSet {
    TFC = 'tfc'
}

const legalSets = [LorcanaSet.TFC];

const bannedCards = new Map([]);

const maxCopiesOfCards = new Map([]);  // Use this later when Dalmatian Puppy is implemented

interface ICardCheckData {
    set_id: ISetCode;
    name_and_subtitle: string;
    type: CardType;
    ink_colors: InkColor[];
    set: LorcanaSet;
    banned: boolean;
    implemented: boolean;
    max_copies_of_card_override?: number;
}

export class DeckValidator {
    private readonly cardData: Map<string, ICardCheckData>;
    private readonly setCodeToId: Map<string, string>;

    public static async createAsync(cardDataGetter: CardDataGetter): Promise<DeckValidator> {
        const allCardsData: ICardDataJson[] = [];
        for (const cardId of cardDataGetter.cardIds) {
            allCardsData.push(await cardDataGetter.getCardAsync(cardId));
        }

        return new DeckValidator(allCardsData, cardDataGetter.setCodeMap);
    }

    private constructor(allCardsData: ICardDataJson[], setCodeToId: Map<string, string>) {
        const implementedCardIds = new Set(cards.keys());
        const overrideNotImplementedCardIds = new Set(overrideNotImplementedCards.keys());

        this.cardData = new Map<string, ICardCheckData>();
        this.setCodeToId = setCodeToId;

        for (const cardData of allCardsData) {
            const cardCheckData: ICardCheckData = {
                set_id: cardData.set_id,
                name_and_subtitle: `${cardData.name}${cardData.subtitle ? `, ${cardData.subtitle}` : ''}`,
                type: DeckValidator.buildTypeFromPrinted(cardData.type),
                set: EnumHelpers.checkConvertToEnum(cardData.set_id.set, LorcanaSet)[0],
                ink_colors: cardData.ink_colors,
                banned: bannedCards.has(cardData.id),
                implemented: !overrideNotImplementedCardIds.has(cardData.id) && (!DeckValidator.checkHasNonAbilityRulesText(cardData) || implementedCardIds.has(cardData.id)),
                max_copies_of_card_override: maxCopiesOfCards.get(cardData.id) as number | undefined
            };

            this.cardData.set(cardData.id, cardCheckData);
        }
    }

    public getUnimplementedCards(): { id: string; set_id: ISetCode; types: string; name_and_subtitle: string }[] {
        const unimplementedCards: { id: string; set_id: ISetCode; types: string; name_and_subtitle: string }[] = [];

        for (const [card_id, cardData] of this.cardData) {
            if (!cardData.implemented) {
                unimplementedCards.push({ id: card_id, set_id: cardData.set_id, types: cardData.type, name_and_subtitle: cardData.name_and_subtitle });
            }
        }

        unimplementedCards.sort((a, b) => a.set_id.set.localeCompare(b.set_id.set) || a.name_and_subtitle.localeCompare(b.name_and_subtitle));

        return unimplementedCards;
    }

    public getMinimumDeckSize(format: LorcanaGameFormat): number {
        switch (format) {
            case LorcanaGameFormat.Constructed:
                return 60;
            default:
                throw new Error(`Unexpected format: ${format}`);
        }
    }

    public getUnimplementedCardsInDeck(deck: IDecklistInternal): { id: string; name: string }[] {
        if (!deck) {
            return [];
        }
        const deckCards: ILorcanaDbCardEntry[] = [...deck.deck];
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

            const deckCards: ILorcanaDbCardEntry[] = [...deck.deck];  // TODO: do we need a copy to check this?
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

                this.checkFormatLegality(cardData, failures);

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

    protected checkFormatLegality(cardData: ICardCheckData, failures: IDeckValidationFailures) {
        if (cardData.banned || !legalSets.includes(cardData.set)) {
            failures[DeckValidationFailureReason.IllegalInFormat].push({ id: cardData.set, name: cardData.name_and_subtitle });
        }
    }

    protected checkMaxCopiesOfCard(card: ILorcanaDbCardEntry, cardData: ICardCheckData, failures: IDeckValidationFailures) {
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
        const cardId = this.setCodeToId.get(set_code);
        return this.cardData.get(cardId);
    }

    private getTotalCardCount(card_list: ILorcanaDbCardEntry[]): number {
        return card_list.reduce((sum, card) => sum + card.count, 0);
    }

    // TODO: this should be moved to Card.ts once its added
    public static buildTypeFromPrinted(type: string): CardType {
        switch (type) {
            case 'character':
                return CardType.Character;
            case 'item':
                return CardType.Item;
            case 'action':
                return CardType.Action;
            case 'song':
                return CardType.Song;
            default:
                throw new Error(`Unexpected card type: ${type}`);
        }
    }

    public static checkHasNonAbilityRulesText(cardData: ICardDataJson) {
        const rulesText = cardData.rules_text;
        if (rulesText !== null && rulesText !== '') {
            return true;
        }

        // all the keywards require explicit implementation TODO: maybe some not!!!
        const abilities = cardData.abilities;
        if (abilities !== null || abilities ? abilities.length : [].length !== 0) {
            return true;
        }

        return false;
    }
}