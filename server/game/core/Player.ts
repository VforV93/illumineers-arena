import type { IGameObjectState } from './GameObject';
import { GameObject } from './GameObject';
import { registerState } from './state/class-decorators';
import { statePrimitive, stateRefArray, stateRefRequired, stateValue } from './state/state-decorators';
import type { LegalActivatedAbilityEntry } from './gameSteps/legalActionTypes';
import type Game from './Game';
import type { IUser } from '../../Settings';
import { GameActionTimer } from './actionTimer/GameActionTimer';
import { PlayerTimeRemainingStatus, type IActionTimer } from './actionTimer/IActionTimer';
import * as Helpers from './utils/Helpers';
import type { Card } from './card/Card';
import type { MoveZoneDestination, ZoneFilter, CardActionType } from './Constants';
import { AbilityRestriction, AlertType, CardType, ChatObjectType, EffectName, PhaseName, PlayType, RelativePlayer, WildcardRelativePlayer, WildcardZoneName, ZoneName } from './Constants';
import { NoopActionTimer } from './actionTimer/NoopActionTimer';
import type { AbilityContext } from './ability/AbilityContext';
import { DeckZone } from './zone/DeckZone';
import type { GameObjectId } from './GameObjectBase';
import { PlayerPromptState } from './PlayerPromptState';
import * as Contract from './utils/Contract';
import { HandZone } from './zone/HandZone';
import { DiscardZone } from './zone/DiscardZone';
import { OutsideTheGameZone } from './zone/OutsideTheGameZone';
import type { ICardWithExertProperty, IPlayableCard } from './card/baseClasses/PlayableCard';
import { PlayableZone } from './PlayableZone';
import type { Deck } from '../../utils/deck/Deck';
import type { ZoneAbstract } from './zone/ZoneAbstract';
import { InkwellZone } from './zone/InkwellZone';
import type { IInPlayCard } from './card/baseClasses/InPlayCard';
import type { CostAdjuster } from './cost/CostAdjuster';
import type { IPlayZoneCardFilterProperties } from './zone/PlayZone';
import * as EnumHelpers from './utils/EnumHelpers';
import type { IDeckListForLoading } from '../../utils/deck/DeckInterfaces';
import type { User } from '../../utils/user/User';
import type { IPlayerSerializedState } from '../Interfaces';
import { logger } from '../../logger';

export type IPlayForPlayerCardFilterProperties = Omit<IPlayZoneCardFilterProperties, 'controller'>;
export type IPlayForPlayerSpecificTypeCardFilterProperties = Omit<IPlayForPlayerCardFilterProperties, 'type'>;


export interface IPlayerState extends IGameObjectState {
    handZone: GameObjectId<HandZone> | null;
    inkwellZone: GameObjectId<InkwellZone> | null;
    discardZone: GameObjectId<DiscardZone> | null;
    outsideTheGameZone: GameObjectId<OutsideTheGameZone> | null;
    deckZone: GameObjectId<DeckZone> | null;
    passedActionPhase: boolean | null;
    decklist: IDeckListForLoading | null;
    numInkableCards: number;
    lore: number;
    costAdjusters: GameObjectId<CostAdjuster>[];
}

@registerState({ copyMode: 'shallow', autoInitialize: false })
export class Player extends GameObject<IPlayerState> {
    public override alwaysTrackState = true;

    public user: IUser;
    private _lobbyUser?: User;
    public printedType: string;
    // TODO: INCOMPLETE
    public socket: any;
    public disconnected: boolean;
    public left: boolean;

    // public get allCards() {
    //     return this.state.decklist.allCards.map(this.game.getCard);
    // }

    // public get tokens() {
    //     return this.state.decklist.tokens.map(this.game.getCard);
    // }

    public get autoSingleTarget() {
        return this.optionSettings.autoSingleTarget;
    }

    public get lastActionId() {
        return this._lastActionId;
    }

    public get lobbyUser(): User | undefined {
        return this._lobbyUser;
    }

    private canTakeActionsThisPhase: null;
    private decklistNames: Deck | null;
    public readonly actionTimer: IActionTimer;
    private limitedPlayed: number;

    @stateRefArray<CostAdjuster>() private accessor _costAdjusters: CostAdjuster[] = [];
    private get costAdjusters(): CostAdjuster[] {
        return this._costAdjusters;
    }

    private abilityMaxByIdentifier: Record<string, any>;
    public promptedActionWindows: { setup?: boolean; action: boolean; ready: boolean };

    public optionSettings: Partial<{ autoSingleTarget: boolean }>;
    private resetTimerAtEndOfRound: boolean;
    public promptState: PlayerPromptState;
    public opponent: Player;
    private playableZones: PlayableZone[];
    private noTimer: boolean;
    private _lastActionId = 0;

    public activeForPreviousPrompt = false;

    /**
     * True if this player has resolved an ability since the last snapshottable timepoint.
     * Read by `Game.confirmationRequiredForRollback` so the engine can demand opponent confirmation
     * when an undo would erase information the opponent has now seen. Reset by the snapshot machinery
     * at each new timepoint.
     */
    public hasResolvedAbilityThisTimepoint = false;

    private _rejectedOpponentUndoRequests = 0;
    private _undoRequestsBlocked = false;

    public get rejectedOpponentUndoRequests(): number {
        return this._rejectedOpponentUndoRequests;
    }

    public get undoRequestsBlocked(): boolean {
        return this._undoRequestsBlocked;
    }

    public incrementRejectedOpponentUndoRequests(): void {
        this._rejectedOpponentUndoRequests++;
    }

    public setUndoRequestsBlocked(blocked: boolean): void {
        this._undoRequestsBlocked = blocked;
    }

    public constructor(id: string, user: IUser, game: Game, useTimer = false) {
        super(game, user.username);

        // Contract.assertNotNullLike(id);
        // Contract.assertNotNullLike(user);
        // Contract.assertNotNullLike(game);

        this.user = user;
        this.id = id;
        this.printedType = 'player';
        this.socket = null;
        this.disconnected = false;
        this.left = false;

        if (useTimer) {
            this.actionTimer = new GameActionTimer(
                60 * 2.5,
                this,
                this.game,
                () => this.game.onActionTimerExpired(this),
                () => this.checkPlayerTimeoutConditions()
            );
            this.actionTimer.addSpecificTimeHandler(20,
                (updateTimerStatusHandler) => {
                    updateTimerStatusHandler(PlayerTimeRemainingStatus.Warning);
                    this.game.addAlert(AlertType.Warning, '{0} has 20 seconds remaining to take an action', this);
                });
            this.actionTimer.addSpecificTimeHandler(10,
                (updateTimerStatusHandler) => {
                    updateTimerStatusHandler(PlayerTimeRemainingStatus.Danger);
                    this.game.addAlert(AlertType.Danger, '{0} has 10 seconds remaining to take an action', this);
                });
        } else {
            this.actionTimer = new NoopActionTimer();
        }

        this.canTakeActionsThisPhase = null;
        this.handZone = new HandZone(game, this);
        this.inkwellZone = new InkwellZone(game, this);
        this.discardZone = new DiscardZone(game, this);
        // mainly used for testing purposes
        this.outsideTheGameZone = new OutsideTheGameZone(game, this);
        this.deckZone = new DeckZone(game, this);

        this.limitedPlayed = 0;
        this.playableZones = [];

        /** @type {Deck} */
        this.decklistNames = null;

        this.abilityMaxByIdentifier = {}; // This records max limits for abilities
        this.promptedActionWindows = user.promptedActionWindows || {
            // these flags represent phase settings
            action: true,
            ready: true
        };
        this.optionSettings = user.settings.optionSettings;
        this.resetTimerAtEndOfRound = false;

        this.promptState = new PlayerPromptState(this);
    }

    /**
     * @override
     * @returns {this is Player}
     */
    public override isPlayer(): this is Player {
        return true;
    }

    public incrementActionId() {
        this._lastActionId++;
    }

    public setLobbyUser(lobbyUser: User): void {
        Contract.assertIsNullLike(this._lobbyUser, 'lobbyUser is already set');
        this._lobbyUser = lobbyUser;
    }

    private checkPlayerTimeoutConditions() {
        return this.game.winnerNames.length === 0;
    }


    public getPlayCards(filter: IPlayForPlayerCardFilterProperties = {}) {
        return this.game.playZone.getCards({ ...filter, controller: this });
    }

    /**
     * @param { IPlayForPlayerSpecificTypeCardFilterProperties } filter
     */
    public getPlayCharacters(filter: IPlayForPlayerSpecificTypeCardFilterProperties = {}) {
        return this.game.playZone.getCharacterCards({ ...filter, controller: this });
    }

    /**
     * @param { IPlayForPlayerSpecificTypeCardFilterProperties } filter
     */
    public getPlayLocations(filter: IPlayForPlayerSpecificTypeCardFilterProperties = {}) {
        return this.game.playZone.getLocationCards({ ...filter, controller: this });
    }

    /**
     * @param { IPlayForPlayerSpecificTypeCardFilterProperties } filter
     */
    public getPlayItems(filter: IPlayForPlayerSpecificTypeCardFilterProperties = {}) {
        return this.game.playZone.getItemCards({ ...filter, controller: this });
    }

    public getDiscardCards(filter: IPlayForPlayerCardFilterProperties = {}) {
        return this.discardZone.getCards({ ...filter });
    }


    public hasSomePlayCard(filter: IPlayForPlayerCardFilterProperties) {
        return this.game.playZone.hasSomeCard({ ...filter, controller: this });
    }

    public hasSomePlayCharacter(filter: IPlayForPlayerSpecificTypeCardFilterProperties = {}): boolean {
        return this.game.playZone.hasSomeCard({ ...filter, type: CardType.Character, controller: this });
    }

    public hasSomePlayLocation(filter: IPlayForPlayerSpecificTypeCardFilterProperties = {}): boolean {
        return this.game.playZone.hasSomeCard({ ...filter, type: CardType.Location, controller: this });
    }

    public hasSomePlayItem(filter: IPlayForPlayerSpecificTypeCardFilterProperties = {}): boolean {
        return this.game.playZone.hasSomeCard({ ...filter, type: CardType.Item, controller: this });
    }


    /**
     * Returns a card in play under this player's control which matches (for uniqueness) the passed card
     * @param {import('./card/baseClasses/InPlayCard').IInPlayCard} card
     * @returns {import('./card/baseClasses/InPlayCard').IInPlayCard[]} Duplicates of passed card (does not check unique status)
     */
    public getDuplicatesInPlay(card: IInPlayCard): IInPlayCard[] {
        return this.getPlayCards().filter((otherCard) =>
            otherCard.title === card.title &&
            otherCard.subtitle === card.subtitle &&
            otherCard !== card
        );
    }

    /**
     * Returns ths top card of the player's deck
     * @returns {import('./card/baseClasses/PlayableCard').IPlayableCard | null} the Card,© or null if the deck is empty
     */
    public getTopCardOfDeck(): IPlayableCard | null {
        if (this.drawDeck && this.drawDeck.length > 0) {
            return this.drawDeck[0];
        }
        return null;
    }

    /**
     * Returns ths top cards of the player's deck
     * @param {number} numCard
     * @returns {import('./card/baseClasses/PlayableOrDeployableCard').IPlayableCard[]} the Card, or null if the deck is empty
     */
    public getTopCardsOfDeck(numCard: number): IPlayableCard[] {
        Contract.assertPositiveNonZero(numCard);
        const deckLength = this.drawDeck.length;
        const cardsToGet = Math.min(numCard, deckLength);

        if (this.drawDeck.length > 0) {
            return this.drawDeck.slice(0, cardsToGet);
        }
        return [];
    }

    /**
     * Draws the passed number of cards from the top of the deck into this players hand, shuffling if necessary
     * @param {number} numCards
     */
    public drawCardsToHand(numCards: number) {
        for (const card of this.drawDeck.slice(0, numCards)) {
            card.moveTo(ZoneName.Hand);
            this.game.addAnimationEvent({
                type: 'DRAW_CARD',
                payload: {
                    playerId: this.id,
                    cardId: card.uuid,
                    remainingDeckSize: this.drawDeck.length,
                },
            });
        }
    }

    public getStartingHandSize() {
        const startingHandSize = 7;
        return startingHandSize;
    }

    /**
     * Shuffles the deck, displaying a message in chat
     * @param {AbilityContext} context
     */
    public shuffleDeck(context: AbilityContext = null) {
        this.game.addMessage('{0} is shuffling their deck', this);
        this.deckZone.shuffle(this.game.randomGenerator);
    }

    public async prepareDecksAsync() {
        const preparedDecklist = await this.decklistNames.buildCardsAsync(this, this.game.cardDataGetter);
        const _cards = preparedDecklist.deckCards.map((x) => this.game.getCard(x));
        this.deckZone.initialize(_cards);

        // set up playable zones now that all relevant zones are created
        // STATE: This _is_ OK for now, as the gameObject references are still kept, but ideally these would also be changed to Refs in the future.
        /** @type {PlayableZone[]} */
        this.playableZones = [
            new PlayableZone(PlayType.PlayFromHand, this.handZone),
            new PlayableZone(PlayType.PlayFromHandShift, this.handZone),
            new PlayableZone(PlayType.PlayFromHandSing, this.handZone),
            new PlayableZone(PlayType.PlayFromHandSingTogether, this.handZone),
            //     new PlayableZone(PlayType.Piloting, this.handZone),
            //     new PlayableZone(PlayType.Smuggle, this.resourceZone),
            //     new PlayableZone(PlayType.Piloting, this.deckZone), // TODO: interaction with Ezra
            new PlayableZone(PlayType.PlayFromOutOfPlay, this.deckZone),
            //     new PlayableZone(PlayType.Piloting, this.discardZone), // TODO: interactions with Fine Addition
            new PlayableZone(PlayType.PlayFromOutOfPlay, this.discardZone),
        ];

        this.decklist = preparedDecklist;
    }

    public async initialiseAsync() {
        this.opponent = this.game.getOtherPlayer(this);
        await this.prepareDecksAsync();
        // console.log('initialiseAsync');
        // this.game.generateToken(this, TokenCardName.Force);
    }

    /**
     * Adds the passed Cost Adjuster to this Player
     * @param source = OngoingEffectSource source of the adjuster
     * @param {CostAdjuster} costAdjuster
     */
    public addCostAdjuster(costAdjuster: CostAdjuster) {
        // @stateRefArray requires assignment (not mutation) to update the underlying state.
        this._costAdjusters = [...this._costAdjusters, costAdjuster];
    }

    /**
     * Unregisters and removes the passed Cost Adjusters from this Player
     * @param {CostAdjuster} adjuster
     */
    public removeCostAdjuster(adjuster: CostAdjuster) {
        if (this.costAdjusters.includes(adjuster)) {
            adjuster.cancel();
            // @stateRefArray requires assignment (not mutation) to update the underlying state.
            this._costAdjusters = this.costAdjusters.filter((r) => r !== adjuster);
        }
    }

    /**
     * @param { String } title the title of the card to check
     * @param { CardType } type the type of the card to check
     * @returns { boolean } true if this player controls a card with the given title and type in play
     */
    public hasCardInPlayWithTitle(title: string, type: CardType): boolean {
        return this.getPlayCards({ type: type, condition: (card) => card.hasName(title) }).length > 0;
    }

    /**
     * @param {ZoneName} zoneName
     * @returns {ZoneAbstract}
     */
    public getZone(zoneName: ZoneName): ZoneAbstract {
        switch (zoneName) {
            case ZoneName.Hand:
                return this.handZone;
            case ZoneName.Deck:
                return this.deckZone;
            case ZoneName.Discard:
                return this.discardZone;
            case ZoneName.Inkwell:
                return this.inkwellZone;
            case ZoneName.Character:
                return this.game.characterZone;
            case ZoneName.Location:
                return this.game.locationZone;
            case ZoneName.Item:
                return this.game.itemZone;
            case ZoneName.OutsideTheGame:
                return this.outsideTheGameZone;
            default:
                Contract.fail(`Unknown zone: ${zoneName}`);
        }
    }


    /** Returns a copy of the player's active cost adjusters. Used by InkCost for the two-pass evaluation. */
    public getCostAdjusters(): CostAdjuster[] {
        return [...this.costAdjusters];
    }

    /**
     * Checks whether card type is consistent with zone, checking for custom out-of-play zones
     * @param {CardType} cardType
     * @param {ZoneName | import('./Constants').MoveZoneDestination} zone
     */
    public isLegalZoneForCardType(cardType: CardType, zone: ZoneName | MoveZoneDestination) {
        const legalZonesForType = Helpers.defaultLegalZonesForCardTypeFilter(cardType);

        return legalZonesForType && EnumHelpers.cardZoneMatches(EnumHelpers.asConcreteZone(zone), legalZonesForType);
    }

    /**
     * Called by the game when the game starts, sets the players decklist
     * @param {Deck} deck
     */
    public selectDeck(deck: Deck) {
        this.decklistNames = deck;
    }

    /**
     * Returns the lobby deck assigned to this player
     * @returns {Deck | null} the deck or null if not set
     */
    public get lobbyDeck(): Deck | null {
        return this.decklistNames;
    }

    // TODO NOISY PR: rearrange this file into sections
    public get hand() {
        return this.handZone.cards;
    }

    public get discard() {
        return this.discardZone.cards;
    }

    public get inkwell() {
        return this.inkwellZone.cards;
    }

    public get drawDeck() {
        return this.deckZone?.deck;
    }

    /**
     * Returns the number of inks available to spend
     */
    public get readyInksCount() {
        return this.inkwellZone.readyInkCount;
    }

    /**
     * Returns the number of exerted resources
     */
    public get exertedInkCount() {
        return this.inkwellZone.exertedInkCount;
    }

    @stateRefRequired<HandZone>() public accessor handZone!: HandZone;
    @stateRefRequired<InkwellZone>() public accessor inkwellZone!: InkwellZone;
    @stateRefRequired<DiscardZone>() public accessor discardZone!: DiscardZone;
    @stateRefRequired<OutsideTheGameZone>() public accessor outsideTheGameZone!: OutsideTheGameZone;
    @stateRefRequired<DeckZone>() public accessor deckZone!: DeckZone;
    @statePrimitive() public accessor passedActionPhase: boolean | null = false;

    @stateValue<IDeckListForLoading | null>() public accessor decklist: IDeckListForLoading | null = null;

    @statePrimitive() public accessor numInkableCards: number = 1;

    @statePrimitive() public accessor lore: number = 0;

    /** Returns the amount of lore this player needs to win (default 20, can be modified by effects). */
    public get loreToWin(): number {
        const overrides = this.getOngoingEffectValues<number>(EffectName.LoreToWin);
        return overrides.length > 0 ? Math.max(...overrides) : 20;
    }


    /**
     * Moves a card from its current zone to the resource zone
     * @param {import('./card/baseClasses/PlayableCard').ICardWithExertProperty} card BaseCard
     * @param {boolean} exert Whether to exert the card. True by default.
     */
    public resourceCard(card: ICardWithExertProperty, exert: boolean = true, isVisible: boolean = false) {
        card.moveTo(ZoneName.Inkwell);
        card.exerted = exert;
        card.inkedThisTurnVisible = isVisible;
    }

    /**
     * Exhaust the specified number of resources
     * @param {number} count
     * @param {import('./card/baseClasses/PlayableCard').ICardWithExhaustProperty[]} [priorityResources=[]]
     */
    // TODO: Create an ExhaustResourcesSystem
    public exertInks(count: number, priorityResources: ICardWithExertProperty[] = []) {
        const readyPriorityResources = priorityResources.filter((resource) => !resource.exerted);  // TODO: I think this is for Smuggle support, possible to simply this
        const regularResourcesToReady = count - this.exertInksInList(readyPriorityResources, count);

        if (regularResourcesToReady > 0) {
            const readyRegularResources = this.inkwellZone.readyInks;
            this.exertInksInList(readyRegularResources, regularResourcesToReady);
        }
    }

    /**
     * Returns how many resources were readied
     * @param {import('./card/baseClasses/PlayableCard').ICardWithExhaustProperty[]} inks
     * @param {number} count
     * @returns {number}
     */
    public exertInksInList(inks: ICardWithExertProperty[], count: number): number {
        if (count < inks.length) {
            inks.slice(0, count).forEach((resource) => resource.exert());
            return count;
        }

        inks.forEach((ink) => ink.exert());  // TODO: still need to finish Exhaust -> Exert "conversion"
        return inks.length;
    }

    /**
     * Adds the given amount of lore to the player
     * @param amount Must be an integer
     */
    public addLore(amount: number): void {
        Contract.assertInteger(amount, 'Lore amount must be an integer');

        if (amount < 0 && this.hasRestriction(AbilityRestriction.LoseLore)) {
            return;
        }

        this.lore = Math.max(0, this.lore + amount);
    }

    /**
 * If possible, exert the given resource and ready another one instead
 * @param {import('./card/baseClasses/PlayableCard').ICardWithExertProperty} resource
 */
    public swapInkReadyState(resource: ICardWithExertProperty) {
        Contract.assertTrue(resource.zoneName === ZoneName.Inkwell, 'Tried to exert a ink that is not in the inkwell zone');

        // The resource is already exerted, do nothing
        if (resource.exerted) {
            return;
        }

        // Find an exerted resource to ready and swap the status
        const exertedResource = this.inkwell.find((card) => card.exerted);
        if (exertedResource) {
            resource.exert();
            exertedResource.exert();
        }
    }

    public getDecklist(): IDeckListForLoading | null {
        return this.decklist;
    }


    /**
     * @param {Card[]} cards
     */
    public setSelectableCards(cards: Card[]) {
        this.promptState.setSelectableCards(cards);
    }

    private _cardLegalActionsMap = new Map<string, CardActionType[]>();
    private _cardLegalChallengeTargetsMap = new Map<string, string[]>();
    private _cardLegalSingerTargetsMap = new Map<string, string[]>();
    private _cardLegalMoveToLocationTargetsMap = new Map<string, string[]>();
    private _cardLegalShiftTargetsMap = new Map<string, string[]>();
    private _cardLegalActivatedAbilitiesMap = new Map<string, LegalActivatedAbilityEntry[]>();

    public setCardLegalActionsMap(map: Map<string, CardActionType[]>): void {
        this._cardLegalActionsMap = map;
    }

    public clearCardLegalActionsMap(): void {
        this._cardLegalActionsMap = new Map();
    }

    public getLegalActionsForCard(cardUuid: string): CardActionType[] | undefined {
        return this._cardLegalActionsMap.get(cardUuid);
    }

    public setCardLegalChallengeTargetsMap(map: Map<string, string[]>): void {
        this._cardLegalChallengeTargetsMap = map;
    }

    public clearCardLegalChallengeTargetsMap(): void {
        this._cardLegalChallengeTargetsMap = new Map();
    }

    public getLegalChallengeTargetsForCard(cardUuid: string): string[] | undefined {
        return this._cardLegalChallengeTargetsMap.get(cardUuid);
    }

    public setCardLegalSingerTargetsMap(map: Map<string, string[]>): void {
        this._cardLegalSingerTargetsMap = map;
    }

    public clearCardLegalSingerTargetsMap(): void {
        this._cardLegalSingerTargetsMap = new Map();
    }

    public getLegalSingerTargetsForCard(cardUuid: string): string[] | undefined {
        return this._cardLegalSingerTargetsMap.get(cardUuid);
    }

    public setCardLegalMoveToLocationTargetsMap(map: Map<string, string[]>): void {
        this._cardLegalMoveToLocationTargetsMap = map;
    }

    public clearCardLegalMoveToLocationTargetsMap(): void {
        this._cardLegalMoveToLocationTargetsMap = new Map();
    }

    public getLegalMoveToLocationTargetsForCard(cardUuid: string): string[] | undefined {
        return this._cardLegalMoveToLocationTargetsMap.get(cardUuid);
    }

    public setCardLegalShiftTargetsMap(map: Map<string, string[]>): void {
        this._cardLegalShiftTargetsMap = map;
    }

    public clearCardLegalShiftTargetsMap(): void {
        this._cardLegalShiftTargetsMap = new Map();
    }

    public getLegalShiftTargetsForCard(cardUuid: string): string[] | undefined {
        return this._cardLegalShiftTargetsMap.get(cardUuid);
    }

    public setCardLegalActivatedAbilitiesMap(map: Map<string, LegalActivatedAbilityEntry[]>): void {
        this._cardLegalActivatedAbilitiesMap = map;
    }

    public clearCardLegalActivatedAbilitiesMap(): void {
        this._cardLegalActivatedAbilitiesMap = new Map();
    }

    public getLegalActivatedAbilitiesForCard(cardUuid: string): LegalActivatedAbilityEntry[] | undefined {
        return this._cardLegalActivatedAbilitiesMap.get(cardUuid);
    }

    public getAttackerHighlightingState(card: Card) {
        return this.promptState.attackTargetingHighlightAttacker === card;
    }

    public currentPrompt() {
        return this.promptState.getState();
    }

    public get selectedCards() {
        return this.promptState.selectedCards;
    }

    /**
     * @param {AbilityContext} context
     * @param {number} amount
     */
    public getRandomInks(context: AbilityContext, amount: number) {
        this.inkwellZone.rearrangeInkExertState(context);
        return this.inkwellZone.getCards().splice(0, amount);
    }

    /**
     * Sets the passed cards as selected
     * @param {Card[]} cards
     */
    public setSelectedCards(cards: Card[]) {
        this.promptState.setSelectedCards(cards);
    }

    public clearSelectedCards() {
        this.promptState.clearSelectedCards();
    }

    public setPrompt(prompt) {
        this.promptState.setPrompt(prompt);
    }

    public cancelPrompt() {
        this.promptState.cancelPrompt();
    }

    public isTopCardShown(activePlayer: Player = this) {
        if (!this.drawDeck || this.drawDeck.length <= 0) {
            return false;
        }

        if (activePlayer === this) {
            return (
                this.getOngoingEffectValues(EffectName.ShowTopCard).includes(WildcardRelativePlayer.Any) ||
                this.getOngoingEffectValues(EffectName.ShowTopCard).includes(RelativePlayer.Self)
            );
        }

        return (
            this.getOngoingEffectValues(EffectName.ShowTopCard).includes(WildcardRelativePlayer.Any) ||
            this.getOngoingEffectValues(EffectName.ShowTopCard).includes(RelativePlayer.Opponent)
        );
    }

    /**
     * @param {ZoneName} zoneName
     * @returns {Card[]}
     */
    public getCardsInZone(zoneName: ZoneFilter): Card[] {
        switch (zoneName) {
            case ZoneName.Hand:
                return this.handZone.cards;
            case ZoneName.Deck:
                return this.deckZone.cards;
            case ZoneName.Discard:
                return this.discardZone.cards;
            case ZoneName.Inkwell:
                return this.inkwellZone.cards;
            case ZoneName.Character:
                return this.game.characterZone.getCards({ controller: this });
            case ZoneName.Location:
                return this.game.locationZone.getCards({ controller: this });
            case ZoneName.Item:
                return this.game.itemZone.getCards({ controller: this });
            case WildcardZoneName.AnyPlay:
                return this.game.playZone.getCards({ controller: this });
            case ZoneName.Shift:
                return this.game.getAllShiftedCards(this);
            case ZoneName.Under:
                return this.game.getAllFaceupCardsUnder(this);
            case ZoneName.OutsideTheGame:
                return this.outsideTheGameZone.cards;
            default:
                Contract.fail(`Unknown zone: ${zoneName}`);
        }
    }

    /**
     * Returns an Array of all characters, locations and items matching the predicate controlled by this player
     * @param {Function} predicate  - DrawCard => Boolean
     */
    public filterCardsInPlay(predicate: (card: Card) => boolean) {
        return this.game.allCards.filter(
            (card) => card.controller === this && EnumHelpers.isPlay(card.zoneName) && predicate(card)
        );
    }

    public isFirstPlayer() {
        return this.game.initialFirstPlayer === this;
    }

    /**
     * @param {ZoneName} zone
     * @param {Player} activePlayer
     */
    public getSummaryForZone(zone: ZoneFilter, activePlayer: Player) {
        Contract.assertFalse(zone === ZoneName.Deck, 'getSummaryForZone should not be called for the deck as it is not used in the UI');

        return this.getCardsInZone(zone)?.map((card) => {
            return card.getSummary(activePlayer);
        }) ?? [];
    }

    public override getShortSummary() {
        return {
            ...super.getShortSummary(),
            type: ChatObjectType.Player,
        };
    }


    public getStateSummary(activePlayer) {
        const isViewingPlayer = activePlayer === this;
        const promptState = isViewingPlayer ? this.promptState.getState() : {};
        const { ...safeUser } = this.user;
        const isActivePlayer =
            this.game.actionPhaseActivePlayer === this ||
            this.game.firstPlayerChooser === this ||
            this.game.currentMulliganPlayer === this;

        const summary = {
            cardPiles: {
                hand: this.getSummaryForZone(ZoneName.Hand, activePlayer),
                outsideTheGame: [], // this.getSummaryForZone(ZoneName.OutsideTheGame, activePlayer),
                inkwell: this.getSummaryForZone(ZoneName.Inkwell, activePlayer),
                play: this.getSummaryForZone(WildcardZoneName.AnyPlay, activePlayer),  // TO REMOVE
                character: this.getSummaryForZone(ZoneName.Character, activePlayer),
                location: this.getSummaryForZone(ZoneName.Location, activePlayer),
                item: this.getSummaryForZone(ZoneName.Item, activePlayer),
                discard: this.getSummaryForZone(ZoneName.Discard, activePlayer),
                shift: this.getSummaryForZone(ZoneName.Shift, activePlayer),
                under: this.getSummaryForZone(ZoneName.Under, activePlayer),
                // we don't get the deck summary here, as it is not needed in the UI
            },
            avatar: this.user.settings.avatar,
            cardback: this.user.settings.cardback,
            dice: this.user.settings.dice,
            background: this.user.settings.background,
            role: this.user.role,
            disconnected: this.disconnected,
            availableInk: this.readyInksCount,
            id: this.id,
            left: this.left,
            name: this.name,
            // optionSettings: this.optionSettings,
            phase: this.game.currentPhase,  //  TODO NO phases in lorcana TODO remove this??
            promptedActionWindows: this.promptedActionWindows,
            // stats: this.getStats(),
            user: safeUser,
            promptState: promptState,
            canUndo: this.game.snapshotManager.countAvailableActionSnapshots(this.id) > 0,
            snapshotData: this.buildAvailableSnapshotsState(isActivePlayer),
            isActivePlayer,
            clock: undefined,
            ...(!(this.actionTimer instanceof NoopActionTimer) ? { timeRemaining: this.actionTimer.timeRemaining ?? 0 } : {}),
            timeRemainingStatus: this.actionTimer.timeRemainingStatus,
            timeRemainingPaused: this.actionTimer.isPaused,
            numCardsInDeck: this.drawDeck?.length ?? 0,
            lore: this.lore,
            topCardOfDeck: undefined
        };

        if (this.isTopCardShown(activePlayer)) {
            const topCard = this.getTopCardOfDeck();
            summary.topCardOfDeck = topCard?.getSummary(activePlayer, true);
        }

        // if (this.showDeck) {
        //     state.showDeck = true;
        //     state.cardPiles.deck = this.getSummaryForZone(this.deck, activePlayer);
        // }

        // if (this.role) {
        //     state.role = this.role.getSummary(activePlayer);
        // }

        return summary;
    }

    /**
     * Builds the snapshot-availability block for the game-state payload.
     * Returns null when undo is disabled so JSON serialisation omits it.
     * Mirrors forceteki Player.ts:1233-1259.
     * @param isActionPhaseActivePlayer - true when this player currently holds action-phase priority
     */
    private buildAvailableSnapshotsState(isActionPhaseActivePlayer: boolean) {
        if (!this.game.isUndoEnabled) {
            return null;
        }

        let availableActionSnapshots = this.game.countAvailableActionSnapshots(this.id);
        const hasStartOfCurrentActionSnapshot = isActionPhaseActivePlayer && availableActionSnapshots > 0;

        if (hasStartOfCurrentActionSnapshot) {
            // don't count the "start of current action" snapshot in the history list
            availableActionSnapshots -= 1;
        }

        return {
            startOfCurrentAction: hasStartOfCurrentActionSnapshot,
            actionSnapshots: availableActionSnapshots,
            actionPhaseSnapshots: this.game.countAvailablePhaseSnapshots(PhaseName.Action),
            readyPhaseSnapshots: this.game.countAvailablePhaseSnapshots(PhaseName.Ready),
            quickSnapshotAvailable: this.game.hasAvailableQuickSnapshot(this.id),
        };
    }

    /**
     * @param {Card} card
     */
    public getCardSelectionState(card: Card) {
        return this.promptState.getCardSelectionState(card);
    }

    /**
     * @param {Card} card
     * @returns {PlayType=}
     */
    public findPlayType(card: Card): PlayType | undefined {
        const zone = this.playableZones.find((zone) => zone.includes(card));
        if (zone) {
            return zone.playingType;
        }

        return undefined;
    }

    /**
     * Checks whether the passed card is in a legal zone for the passed type of play
     * @param {Card} card
     * @param {PlayType} [playingType]
     */
    public isCardInPlayableZone(card: Card, playingType: PlayType = null) {
        // Check if card can be legally played by this player out of discard from an ongoing effect
        if (
            playingType === PlayType.PlayFromOutOfPlay &&
            card.zoneName === ZoneName.Discard &&
            card.hasOngoingEffect(EffectName.CanPlayFromDiscard)
        ) {
            return card
                .getOngoingEffectValues(EffectName.CanPlayFromDiscard)
                .map((value) => value.player ?? card.owner)
                .includes(this);
        }

        // Check if card can be played from under an item that has CanPlayCharactersFromUnder (e.g. The Black Cauldron)
        if (
            playingType === PlayType.PlayFromOutOfPlay &&
            card.zoneName === ZoneName.Under &&
            card.owner === this &&
            card.isCharacter()
        ) {
            const underZoneController = (card.zone as { controller?: Card })?.controller;
            return underZoneController?.hasOngoingEffect(EffectName.CanPlayCharactersFromUnder) ?? false;
        }

        // Default to checking if there is a zone that matches play type and includes the card
        return this.playableZones.some(
            (zone) => (!playingType || zone.playingType === playingType) && zone.includes(card)
        );
    }

    //  TODO: make this reset for MainPhase?
    /**
     * Called at the start of the Action Phase.  Resets some of the single round parameters
     */
    public resetForActionPhase() {
        if (this.resetTimerAtEndOfRound) {
            this.noTimer = false;
        }
        this.passedActionPhase = false;
        this.numInkableCards = 1;
    }

    /**
     * Increases the number of inkable cards by the given amount
     * @param {number} amount
     */
    public increaseNumInkableCards(amount: number = 1) {
        this.numInkableCards += amount;
    }

    /**
     * Called at the end of the Action Phase.  Resets some of the single round parameters
     */
    public cleanupFromActionPhase() {
        this.passedActionPhase = null;
    }

    /**
     * Captures a player's current state in readable format
     * @param player The player string object
     * @returns A simplified player state representation
     */
    public capturePlayerState(player: string): IPlayerSerializedState {
        const state: IPlayerSerializedState = {};
        try {
            Contract.assertNotNullLike(this.game, `Game object in capturePlayerState is null for player ${this.id}`);
            // Hand cards
            if (this.handZone && this.handZone.cards && this.handZone.cards.length > 0) {
                state.hand = this.handZone.cards.map((card) => card.internalName);
            }

            // Shift
            const shift = this.game.getAllShiftedCards(this);
            if (shift.length > 0) {
                state.shift = shift
                    .map((card) => Helpers.safeSerialize(this.game, () => card.getCardState(), card.internalName));
            }

            // Play
            const play = this.getPlayCharacters();
            if (play.length > 0) {
                state.play = play
                    .map((card) => Helpers.safeSerialize(this.game, () => card.getCardState(), card.internalName));
            }

            // Character
            const character = this.getPlayCharacters();
            if (character.length > 0) {
                state.character = character
                    .map((card) => Helpers.safeSerialize(this.game, () => card.getCardState(), card.internalName));
            }

            // Location
            const location = this.getPlayLocations();
            if (location.length > 0) {
                state.location = location
                    .map((card) => Helpers.safeSerialize(this.game, () => card.getCardState(), card.internalName));
            }

            // Item
            const item = this.getPlayItems();
            if (item.length > 0) {
                state.item = item
                    .map((card) => Helpers.safeSerialize(this.game, () => card.getCardState(), card.internalName));
            }

            // Discard pile
            if (this.discardZone.count > 0) {
                state.discard = this.discardZone.cards.map((card) => card.internalName);
            }

            // Deck (top few cards only to avoid excessive data)
            state.deck = this.deckZone.cards.slice(0, 5).map((card) => card.internalName);

            // Inkwell
            if (this.inkwellZone.count > 0) {
                // If it's ready, just return the card name
                state.inkwell = this.inkwellZone.cards.map((card) =>
                    (Helpers.safeSerialize(this.game, () =>
                        (!card.exerted
                            ? card.internalName
                            : {
                                card: card.internalName,
                                exerted: card.exerted
                            }), card.internalName
                    )));
            }

            // Initiative
            state.isFirstPlayer = this.isFirstPlayer();
        } catch (error) {
            logger.error('Error capturing player state', {
                error: { message: error.message, stack: error.stack },
                playerId: this.id
            });
            throw error;
        }

        return state;
    }
}