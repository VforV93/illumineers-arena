import type { Card } from '../card/Card';
import * as Contract from '../utils/Contract';
import type { GameObjectId, IGameObjectBaseState } from '../GameObjectBase';
import type { IZoneCardFilterProperties } from './ZoneAbstract';
import { ZoneAbstract } from './ZoneAbstract';
import type { MoveZoneDestination } from '../Constants';
import { registerStateBase } from '../state/class-decorators';
import { stateValue } from '../state/state-decorators';

export interface ISimpleZoneState<TCard extends Card> extends IGameObjectBaseState {
    cardsRefs: GameObjectId<TCard>[];
}


/** Interface for zones that use a basic add card / remove card API */
export interface IAddRemoveZone {
    addCard(card: Card, zone?: MoveZoneDestination, index?: number): void;
    removeCard(card: Card): void;
}

export interface IZoneState<TCard extends Card> extends IGameObjectBaseState {
    cardsRefs: GameObjectId<TCard>[];
}

/**
 * Base class for all Zones that contain a list of Cards. Defines some common properties and methods.
 */
@registerStateBase()
export abstract class SimpleZone<TCard extends Card = Card, TState extends IZoneState<TCard> = IZoneState<TCard>> extends ZoneAbstract<TCard, TState> {
    @stateValue<GameObjectId<TCard>[]>() protected accessor cardsRefs: GameObjectId<TCard>[] = [];

    /** Number of cards in the zone */
    public override get count(): number {
        return this.cardsRefs.length;
    }

    public override get cards(): TCard[] {
        return this.cardsRefs.map((x) => this.game.gameObjectManager.get(x));
    }

    protected override setupDefaultState() {
        super.setupDefaultState();
        this.cardsRefs = [];
    }

    /** Get the cards from this zone with an optional filter */
    public getCards(filter?: IZoneCardFilterProperties): TCard[] {
        return this.cards.filter(this.buildFilterFn(filter));
    }

    /** Get the index of a specific card in this zone, returns -1 if not found */
    public getCardIndex(card: TCard): number {
        return this.cards.indexOf(card);
    }

    public addCard(card: TCard) {
        Contract.assertFalse(this.cards.includes(card), `Attempting to add card ${card.internalName} to ${this} twice`);

        this.cardsRefs.push(card.getObjectId());
    }

    public addCardAtIndex(card: TCard, index: number) {
        Contract.assertNonNegative(index);
        Contract.assertTrue(index <= this.cardsRefs.length, `Index ${index} is out of bounds for zone of length ${this.cardsRefs.length}`);
        this.cardsRefs.splice(index, 0, card.getObjectId());
    }

    public removeCard(card: Card) {
        const cardIdx = this.cards.indexOf(card as TCard);

        Contract.assertFalse(cardIdx === -1, `Attempting to remove card ${card.internalName} from ${this} but it is not there. Its current zone is ${card.zone}.`);

        this.cardsRefs.splice(cardIdx, 1);
    }

    public override toString() {
        return ('game' in this.owner ? `${this.owner.name}:` : '') + this.name;
    }
}
