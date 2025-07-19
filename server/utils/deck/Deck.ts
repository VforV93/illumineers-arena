import type { CardDataGetter } from '../cardData/CardDataGetter';
import type { IDecklistInternal, IInternalCardEntry, ILorcanaDbCardEntry } from './DeckInterfaces';
import * as Contract from '../../game/core/utils/Contract';
import type { GameObjectRef } from '../../game/core/GameObjectBase';
import type { IPlayableCard } from '../../game/core/card/baseClasses/PlayableCard';
import type { Card } from '../../game/core/card/Card';

export interface IDeckList {
    deckCards: GameObjectRef<IPlayableCard>[];
    outOfPlayCards: any[];
    outsideTheGameCards: GameObjectRef<Card>[];
    // tokens: GameObjectRef<ITokenCard>[];
    // base: GameObjectRef<IBaseCard> | undefined;
    // leader: GameObjectRef<ILeaderCard> | undefined;
    allCards: GameObjectRef<Card>[];
}

export class Deck {
    private static buildDecklistEntry(cardId: string, count: number, cardDataGetter: CardDataGetter): IInternalCardEntry {
        const internalId = cardId;  // cardDataGetter.setCodeMap.get(cardId);
        Contract.assertNotNullLike(internalId, `Card ${cardId} not found in set code map`);

        const mapEntry = cardDataGetter.cardMap.get(internalId);
        Contract.assertNotNullLike(mapEntry, `Card internal id ${internalId} for set code ${cardId} not found in card map`);

        return { id: cardId, count, internalName: mapEntry.id, cost: mapEntry.ink_cost };
    }

    public readonly id?: string;
    private readonly cardDataGetter: CardDataGetter;
    private deckCards: Map<string, number>;

    public constructor(decklist: IDecklistInternal, cardDataGetter: CardDataGetter) {
        this.id = decklist.deckID;

        const allCardIds = new Set(
            decklist.deck.map((cardEntry) => cardEntry.id)
        );

        this.deckCards = this.convertCardListToMap(decklist.deck, allCardIds);
        this.cardDataGetter = cardDataGetter;
    }

    public getDecklist(): IDecklistInternal {
        return {
            deck: this.convertMapToCardList(this.deckCards),
        };
    }

    private convertMapToCardList(cardsMap: Map<string, number>): IInternalCardEntry[] {
        const cardList: IInternalCardEntry[] = [];
        for (const [id, count] of cardsMap.entries()) {
            if (count === 0) {
                continue;
            }

            cardList.push(Deck.buildDecklistEntry(id, count, this.cardDataGetter));
        }

        return cardList;
    }

    private convertCardListToMap(cardList: ILorcanaDbCardEntry[], allCardIds: Set<string>) {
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
}