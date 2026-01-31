import type { CardDataGetter } from '../cardData/CardDataGetter';
import type { IDeckListForLoading, IDecklistInternal, IInternalCardEntry, ILorcanaDbFormatCardEntry } from './DeckInterfaces';
import * as CardHelpers from '../../game/core/card/CardHelpers';
import * as Contract from '../../game/core/utils/Contract';
import type { Player } from '../../game/core/Player';
import type { Card } from '../../game/core/card/Card';
import { cards } from '../../game/cards/Index';
import { type Rarity } from '../../game/core/Constants';
import { checkVariantCardsPermitted } from '../RoleUtils';

export class Deck {
    private static buildDecklistEntry(cardId: string, count: number, cardDataGetter: CardDataGetter, variantCardId?: string): IInternalCardEntry {
        const internalId = cardId;  // cardDataGetter.setCodeMap.get(cardId);
        Contract.assertNotNullLike(internalId, `Card ${cardId} not found in set code map`);

        const mapEntry = cardDataGetter.cardMap.get(internalId);
        Contract.assertNotNullLike(mapEntry, `Card internal id ${internalId} for set code ${cardId} not found in card map`);

        return { id: cardId, count, internalName: mapEntry.id, cost: mapEntry.ink_cost, type: mapEntry.type, ...(variantCardId && { variant_card_id: variantCardId }) };
    }

    public readonly id?: string;
    public readonly originalDeckList: IDecklistInternal;
    private readonly cardDataGetter: CardDataGetter;
    private deckCards: Map<string, number>;
    private variantCards: Map<string, string>; // Map of cardId -> variantCardId

    public constructor(decklist: IDecklistInternal, cardDataGetter: CardDataGetter) {
        this.id = decklist.deckID;

        const allCardIds = new Set(
            decklist.deck.map((cardEntry) => cardEntry.id)
        );

        this.deckCards = this.convertCardListToMap(decklist.deck, allCardIds);
        this.variantCards = new Map();

        // Store variant card preferences from the decklist
        for (const cardEntry of decklist.deck) {
            if (cardEntry.variant_card_id) {
                this.variantCards.set(cardEntry.id, cardEntry.variant_card_id);
            }
        }

        this.cardDataGetter = cardDataGetter;
        this.originalDeckList = decklist;
    }

    public getDecklist(): IDecklistInternal {
        return {
            deck: this.convertMapToCardList(this.deckCards),
        };
    }

    public async buildCardsAsync(player: Player, cardDataGetter: CardDataGetter): Promise<IDeckListForLoading> {
        const result: IDeckListForLoading = {
            deckCards: [],
            outOfPlayCards: [],
            outsideTheGameCards: [],
            allCards: []
        };

        const role = player.lobbyUser?.getRole();

        const variantCardPreferences = new Map<string, { variantCardId: string; rarity: Rarity }>();


        if (checkVariantCardsPermitted(role)) {
            // Fetch user's variant preferences from MongoDB
            const { getMongoDbServiceAsync } = await import('../../services/MongoDBService');
            const mongoService = await getMongoDbServiceAsync();

            if (mongoService && player.user) {
                try {
                    const preferences = await mongoService.getVariantCardPreferencesAsync(player.user.id);
                    if (preferences?.list) {
                        // console.log(`User ${player.user.id} has ${preferences.list.length} variant preferences`);
                        // Create a map of cardId -> variantCardId for quick lookups
                        for (const pref of preferences.list) {
                            // console.log(`  Variant pref: ${pref.cardId} -> ${pref.variantCardId}`);
                            variantCardPreferences.set(pref.cardId, { variantCardId: pref.variantCardId, rarity: pref.rarity });
                        }
                    }
                } catch (error) {
                    console.error('Failed to load variant preferences:', error);
                    // Continue without variant preferences if there's an error
                }
            }
        }

        // console.log(`Deck has ${this.deckCards.size} unique cards`);
        // for (const [setCode, count] of this.deckCards) {
        //     console.log(`  Deck card: ${setCode} x${count}`);
        // }

        // TODO: get all card data at once to reduce async calls

        // deck
        for (const [cardSetCode, count] of this.deckCards ?? []) {
            // Get card data to check for variant preference
            const cardData = await cardDataGetter.getCardBySetCodeAsync(cardSetCode);

            const finalVariantCardId = variantCardPreferences.get(cardData.id);

            const cardCopies = await this.buildCardsFromSetCodeAsync(
                cardSetCode,
                player,
                cardDataGetter,
                count,
                finalVariantCardId?.variantCardId,
                finalVariantCardId?.rarity
            );

            for (const cardCopy of cardCopies) {
                Contract.assertTrue(cardCopy.isPlayable(), `Card ${cardCopy.internalName} cannot be in the deck`);
                result.deckCards.push(cardCopy.getRef());
            }
        }
        result.allCards.push(...result.deckCards);

        return result;
    }

    private convertMapToCardList(cardsMap: Map<string, number>): IInternalCardEntry[] {
        const cardList: IInternalCardEntry[] = [];
        for (const [id, count] of cardsMap.entries()) {
            if (count === 0) {
                continue;
            }

            const variantCardId = this.variantCards.get(id);
            cardList.push(Deck.buildDecklistEntry(id, count, this.cardDataGetter, variantCardId));
        }

        return cardList;
    }

    private convertCardListToMap(cardList: ILorcanaDbFormatCardEntry[], allCardIds: Set<string>) {
        const cardsMap = new Map<string, number>();
        const missingCardIds = new Set(allCardIds);

        for (const cardEntry of cardList) {
            cardsMap.set(cardEntry.id, cardEntry.count);
            missingCardIds.delete(cardEntry.id);
        }

        // add an entry with count 0 for cards that are in the other part of the decklist
        for (const cardId of missingCardIds) {
            cardsMap.set(cardId, 0);
        }

        return cardsMap;
    }

    private async buildCardsFromSetCodeAsync(
        setCode: string,
        player: Player,
        cardDataGetter: CardDataGetter,
        count: number,
        variantCardId?: string,
        rarity?: Rarity
    ) {
        if (count === 0) {
            return [];
        }

        // TODO: use Object.freeze() to make card data immutable
        const cardData = await cardDataGetter.getCardBySetCodeAsync(setCode);
        const generatedCards: Card[] = [];

        if (variantCardId && variantCardId !== cardData.id) {
            cardData.variantCardId = variantCardId;
            cardData.rarity = rarity ?? undefined;
        }

        for (let i = 0; i < count; i++) {
            const CardConstructor = cards.get(cardData.id) ?? CardHelpers.createUnimplementedCard;
            const card: Card = new CardConstructor(player, cardData);
            generatedCards.push(card);
        }

        return generatedCards;
    }
}