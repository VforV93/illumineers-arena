import { registerState } from '../state/class-decorators';
import { stateValue } from '../state/state-decorators';
import type { IRandomness } from '../Randomness';
import type { Card } from '../card/Card';
import type { MoveZoneDestination } from '../Constants';
import { ZoneName, DeckZoneDestination, WildcardRelativePlayer } from '../Constants';
import type { Player } from '../Player';
import * as Contract from '../utils/Contract';
import * as Helpers from '../utils/Helpers';
import type { IAddRemoveZone, IZoneCardFilterProperties } from './ZoneAbstract';
import { ZoneAbstract } from './ZoneAbstract';
import type { GameEvent } from '../event/GameEvent';
import type { IPlayableCard } from '../card/baseClasses/PlayableCard';
import type Game from '../Game';
import type { GameObjectId, IGameObjectBaseState } from '../GameObjectBase';

export interface IDeckZoneState extends IGameObjectBaseState {
    deckRefs: GameObjectId<IPlayableCard>[];

    // cards that have been selected for a search effect are considered "in the deck zone" but not "in the deck"
    // while the effect is resolving.
    // These cards will be moved back to deck if they are somehow still there at the end of the action
    // (e.g. Ariel Spectacular Singer).
    searchingCardsRefs: GameObjectId<IPlayableCard>[];
}

@registerState({ copyMode: 'shallow', autoInitialize: false })
export class DeckZone extends ZoneAbstract<IPlayableCard, IDeckZoneState> implements IAddRemoveZone {
    public override readonly hiddenForPlayers: WildcardRelativePlayer.Any;
    public override readonly owner: Player;
    public override readonly name: ZoneName.Deck;

    @stateValue<GameObjectId<IPlayableCard>[]>() protected accessor deckRefs: GameObjectId<IPlayableCard>[] = [];
    @stateValue<GameObjectId<IPlayableCard>[]>() protected accessor searchingCardsRefs: GameObjectId<IPlayableCard>[] = [];

    public override get cards(): IPlayableCard[] {
        return this.deckRefs.concat(this.searchingCardsRefs).map((x) => this.game.gameObjectManager.get(x));
    }

    public get deck(): IPlayableCard[] {
        return this.deckRefs.map((x) => this.game.gameObjectManager.get(x));
    }

    public get searchingCards(): IPlayableCard[] {
        return this.searchingCardsRefs.map((x) => this.game.gameObjectManager.get(x));
    }

    public override get count() {
        return this.deckRefs.length;
    }

    public get topCard(): IPlayableCard | null {
        return this.deckRefs.length > 0 ? this.game.gameObjectManager.get(this.deckRefs[0]) : null;
    }

    public constructor(game: Game, owner: Player) {
        super(game, owner);

        this.hiddenForPlayers = WildcardRelativePlayer.Any;
        this.name = ZoneName.Deck;
    }

    protected override setupDefaultState(): void {
        super.setupDefaultState();
        this.deckRefs = [];
        this.searchingCardsRefs = [];
    }

    public initialize(cards: IPlayableCard[]) {
        this.deckRefs = cards.map((x) => x.getObjectId());

        cards.forEach((card) => card.initializeZone(this));
    }

    public override getCards(filter?: IZoneCardFilterProperties): IPlayableCard[] {
        return this.cards.filter(this.buildFilterFn(filter));
    }

    public override hasSomeCard(filter: IZoneCardFilterProperties): boolean {
        return this.getCards(filter).length > 0;
    }

    public override hasCard(card: Card): boolean {
        const cardCount = this.cards.filter((zoneCard: IPlayableCard) => zoneCard === card).length;

        Contract.assertFalse(cardCount > 1, `Found ${cardCount} duplicates of ${card.internalName} in ${this.name}`);

        return cardCount === 1;
    }

    public getTopCards(numCards: number) {
        Contract.assertNonNegative(numCards);

        const deck = this.deck;
        const cardsToGet = Math.min(numCards, deck.length);
        return deck.slice(0, cardsToGet);
    }

    public addCardToTop(card: IPlayableCard) {
        this.addCard(card, DeckZoneDestination.DeckTop);
    }

    public addCardToBottom(card: IPlayableCard) {
        this.addCard(card, DeckZoneDestination.DeckTop);
    }

    public addCard(card: IPlayableCard, zone: DeckZoneDestination) {
        Contract.assertTrue(card.isPlayable());
        Contract.assertEqual(card.controller, this.owner, `Attempting to add card ${card.internalName} to ${this} but its controller is ${card.controller}`);
        Contract.assertFalse(this.cards.includes(card), `Attempting to add card ${card.internalName} to ${this} but it is already there`);

        switch (zone) {
            case DeckZoneDestination.DeckTop:
                this.deckRefs.unshift(card.getObjectId());
                return;
            case DeckZoneDestination.DeckBottom:
                this.deckRefs.push(card.getObjectId());
                return;
            default:
                Contract.fail(`Unknown value for DeckZoneDestination enum: ${zone}`);
        }
    }

    public addCardAtIndex(card: Card, index: number): void {
        throw new Error('Cannot add card to deck at a specific index.');
    }

    public removeTopCard(): IPlayableCard | null {
        const card = this.deckRefs.pop();
        return this.game.gameObjectManager.get(card);
    }

    public removeCard(card: Card) {
        Contract.assertTrue(card.isPlayable());

        const foundCardInDeckIdx = this.tryGetCardIdx(card, this.deckRefs);
        const foundCardInSearchingCardsIdx = this.tryGetCardIdx(card, this.searchingCardsRefs);

        Contract.assertFalse(
            foundCardInDeckIdx == null && foundCardInSearchingCardsIdx == null,
            `Attempting to remove card ${card.internalName} from ${this} but it is not there. Its current zone is ${card.zone}.`
        );
        Contract.assertFalse(
            foundCardInDeckIdx != null && foundCardInSearchingCardsIdx != null,
            `Attempting to remove card ${card.internalName} from ${this} but found duplicate entries for it in both the deck and searched cards piles`
        );

        if (foundCardInDeckIdx != null) {
            this.deckRefs.splice(foundCardInDeckIdx, 1);
            return;
        }

        this.searchingCardsRefs.splice(foundCardInSearchingCardsIdx, 1);
    }

    public shuffle(randomGenerator: IRandomness) {
        this.deckRefs = Helpers.shuffle(this.deckRefs, randomGenerator);
    }

    /**
     * Moves one or more cards to the "searching area" of the deck zone while they are being acted on by a search effect
     * @param cards Cards to move
     * @param triggeringEvent The event that triggered the search. A cleanup handler will be added in case any cards are left in the zone when it finishes resolving.
     */
    public moveCardsToSearching(cards: Card | Card[], triggeringEvent: GameEvent) {
        for (const card of Helpers.asArray(cards)) {
            Contract.assertTrue(card.isPlayable());

            const foundCardInDeckIdx = this.tryGetCardIdx(card, this.deckRefs);
            Contract.assertNotNullLike(
                foundCardInDeckIdx,
                `Attempting to move card ${card.internalName} to the searching area of ${this} but it is not in the deck. Its current zone is ${card.zone}.`
            );

            this.deckRefs.splice(foundCardInDeckIdx, 1);
            this.searchingCardsRefs.push(card.getObjectId());
        }

        triggeringEvent.addCleanupHandler(() => {
            for (const card of this.searchingCards) {
                // GameObjectId is just the uuid string — compare directly.
                Contract.assertFalse(this.deckRefs.some((id) => id === card.uuid), `Attempting to move ${card.internalName} back to deck from search area but it is already in the deck`);
                this.deckRefs.push(card.getObjectId());
            }

            this.searchingCardsRefs = [];
        });
    }

    private tryGetCardIdx(card: IPlayableCard, list: GameObjectId<IPlayableCard>[]): number | null {
        // GameObjectId is just the uuid string — direct equality.
        const idx = list.findIndex((id) => id === card.uuid);
        return idx === -1 ? null : idx;
    }

    protected override checkZoneMatches(card: Card, zone: MoveZoneDestination | null) {
        Contract.assertTrue(
            ([DeckZoneDestination.DeckBottom, DeckZoneDestination.DeckTop] as MoveZoneDestination[]).includes(zone),
            `Attempting to move ${card.internalName} to ${this} with incorrect zone parameter (must be DeckBottom or DeckTop): ${zone}`
        );
    }
}
