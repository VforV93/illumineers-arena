import { CardType } from '../Constants';
import type { Player } from '../Player';
import * as Contract from '../utils/Contract';
import { Card } from './Card';
import type { ICardDataJson } from '../../../utils/cardData/CardDataInterfaces';
import { ActionCard } from './ActionCard';
import { CharacterCard } from './CharacterCard';
import { LocationCard } from './LocationCard';


/**
 * Create a default implementation for a card from cardData by calling the appropriate
 * derived class constructor based on the card type
 */
export function createUnimplementedCard(owner: Player, cardData: ICardDataJson): Card {
    Contract.assertNotNullLike(cardData?.type);
    const cardType = Card.buildTypeFromPrinted(cardData.type);

    switch (cardType) {
        case CardType.Action:
            return new ActionCard(owner, cardData);
        case CardType.Character:
            return new CharacterCard(owner, cardData);
        case CardType.Location:
            return new LocationCard(owner, cardData);
        case CardType.Song:
            return new ActionCard(owner, cardData);
        case CardType.Item:
            // return new CharacterCard(owner, cardData);  TODO: implement ItemCard
            return new ActionCard(owner, cardData);
        default:
            throw new Error(`Unexpected card type: ${cardType}`);
    }
}