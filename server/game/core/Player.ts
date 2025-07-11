import type { IGameObjectState } from './GameObject';
// import type { IDeckList } from '../../utils/deck/Deck';
import { GameObject } from './GameObject';
import type Game from './Game';
import type { IUser } from '../../Settings';
import { StandardActionTimer } from './actionTimer/StandardActionTimer';
import { PlayerTimeRemainingStatus, type IActionTimer } from './actionTimer/IActionTimer';
import type { Card } from './card/Card';
import { AlertType } from './Constants';
import { NoopActionTimer } from './actionTimer/NoopActionTimer';

export interface IPlayerState extends IGameObjectState {
    // handZone: GameObjectRef<HandZone>;
    // resourceZone: GameObjectRef<ResourceZone>;
    // discardZone: GameObjectRef<DiscardZone>;
    // outsideTheGameZone: GameObjectRef<OutsideTheGameZone>;
    // deckZone: GameObjectRef<DeckZone>;
    passedActionPhase: boolean;
    decklist: any; // IDeckList
}

export class Player extends GameObject<IPlayerState> {
    public user: IUser;
    public printedType: string;
    // TODO: INCOMPLETE
    public socket: any;
    public disconnected: boolean;
    public left: boolean;
    private playableZones: any[]; // TODO: fix any
    private decklistNames: any; // TODO: fix any
    public promptState: any;  // : PlayerPromptState

    // TODO: Convert all Zones to Refs and let the GameStateManager keep them there alone?
    // public get handZone(): HandZone {
    //     return this.game.gameObjectManager.get(this.state.handZone);
    // }

    // public get resourceZone(): ResourceZone {
    //     return this.game.gameObjectManager.get(this.state.resourceZone);
    // }

    // public get discardZone(): DiscardZone {
    //     return this.game.gameObjectManager.get(this.state.discardZone);
    // }

    // public get outsideTheGameZone(): OutsideTheGameZone {
    //     return this.game.gameObjectManager.get(this.state.outsideTheGameZone);
    // }

    // public get deckZone(): DeckZone {
    //     return this.game.gameObjectManager.get(this.state.deckZone);
    // }


    public get passedActionPhase() {
        return this.state.passedActionPhase;
    }

    public set passedActionPhase(value: boolean | null) {
        this.state.passedActionPhase = value;
    }

    public get decklist(): any { // IDeckList
        return this.state.decklist;
    }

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

    private canTakeActionsThisPhase: null;
    public readonly actionTimer: IActionTimer;
    private limitedPlayed: number;

    private costAdjusters: any[];
    private abilityMaxByIdentifier: Record<string, any>;
    public promptedActionWindows: { setup?: boolean; action: boolean; regroup: boolean };

    public optionSettings: Partial<{ autoSingleTarget: boolean }>;
    private resetTimerAtEndOfRound: boolean;
    public opponent: Player;
    private noTimer: boolean;
    private _lastActionId = 0;

    public constructor(id: string, user: IUser, game: Game, useTimer = false) {
        super(game, user.username);

        // Contract.assertNotNullLike(id);
        // Contract.assertNotNullLike(user);
        // Contract.assertNotNullLike(game);

        this.user = user;
        this.state.id = id;
        this.printedType = 'player';
        this.socket = null;
        this.disconnected = false;
        this.left = false;

        if (useTimer) {
            this.actionTimer = new StandardActionTimer(
                60,
                this,
                this.game,
                () => this.game.onActionTimerExpired(this),
                (promptUuid: string, playerActionId: number) => this.checkPlayerTimeoutConditions(promptUuid, playerActionId)
            );
            this.actionTimer.addSpecificTimeHandler(20,
                (updateTimerStatusHandler) => {
                    updateTimerStatusHandler(PlayerTimeRemainingStatus.Warning);
                    this.game.addAlert(AlertType.Warning, '{0} has 20 seconds remaining to take an action before being kicked for inactivity', this);
                });
            this.actionTimer.addSpecificTimeHandler(10,
                (updateTimerStatusHandler) => {
                    updateTimerStatusHandler(PlayerTimeRemainingStatus.Danger);
                    this.game.addAlert(AlertType.Danger, '{0} has 10 seconds remaining to take an action before being kicked for inactivity', this);
                });
        } else {
            this.actionTimer = new NoopActionTimer();
        }

        this.canTakeActionsThisPhase = null;
        // this.state.handZone = new HandZone(game, this).getRef();
        // this.state.resourceZone = new ResourceZone(game, this).getRef();
        // this.state.discardZone = new DiscardZone(game, this).getRef();
        // mainly used for staging tokens when they are created / removed
        // this.state.outsideTheGameZone = new OutsideTheGameZone(game, this).getRef();
        // this.state.baseZone = null;
        // this.state.deckZone = new DeckZone(game, this).getRef();

        this.limitedPlayed = 0;
        this.playableZones = [];

        /** @type {Deck} */
        this.decklistNames = null;

        /** @type {CostAdjuster[]} */
        this.costAdjusters = [];
        this.abilityMaxByIdentifier = {}; // This records max limits for abilities

        this.optionSettings = user.settings.optionSettings;
        this.resetTimerAtEndOfRound = false;

        this.promptState = null;  // new PlayerPromptState(this);
    }

    public incrementActionId() {
        this._lastActionId++;
    }

    private checkPlayerTimeoutConditions(promptUuid: string, playerActionId: number) {
        return this.game.currentOpenPrompt.uuid === promptUuid &&
          playerActionId === this._lastActionId &&
          this.game.winner == null;
    }

    public async prepareDecksAsync() {
        const preparedDecklist = []; // await this.decklistNames.buildCardsAsync(this, this.game.cardDataGetter);
        // this.deckZone.initialize(preparedDecklist.deckCards.map((x) => this.game.getCard(x)));

        // set up playable zones now that all relevant zones are created
        // STATE: This _is_ OK for now, as the gameObject references are still kept, but ideally these would also be changed to Refs in the future.
        /** @type {PlayableZone[]} */
        this.playableZones = [];
        //     new PlayableZone(PlayType.PlayFromHand, this.handZone),
        //     new PlayableZone(PlayType.Piloting, this.handZone),
        //     new PlayableZone(PlayType.Smuggle, this.resourceZone),
        //     new PlayableZone(PlayType.Piloting, this.deckZone), // TODO: interaction with Ezra
        //     new PlayableZone(PlayType.PlayFromOutOfPlay, this.deckZone),
        //     new PlayableZone(PlayType.Piloting, this.discardZone), // TODO: interactions with Fine Addition
        //     new PlayableZone(PlayType.PlayFromOutOfPlay, this.discardZone),
        // ];

        this.state.decklist = preparedDecklist;
        await null; // TODO: fix
    }

    public async initialiseAsync() {
        this.opponent = this.game.getOtherPlayer(this);
        await this.prepareDecksAsync();
        // this.game.generateToken(this, TokenCardName.Force);
    }

    public selectDeck(deck: any) { // IDeckList
        this.state.decklist = deck;
    }

    public getDecklist(): any { // IDeckList
        return this.state.decklist;
    }


    /**
     * @param {Card[]} cards
     */
    public setSelectableCards(cards: Card[]) {
        this.promptState.setSelectableCards(cards);
    }

    public setPrompt(prompt) {
        this.promptState.setPrompt(prompt);
    }

    public cancelPrompt() {
        this.promptState.cancelPrompt();
    }

    public getStateSummary(activePlayer) {
        console.log('getStateSummary');
        const isActivePlayer = activePlayer === this;
        const promptState = isActivePlayer ? this.promptState.getState() : {};
        const { ...safeUser } = this.user;

        let isActionPhaseActivePlayer = null;
        if (this.game.state.actionPhaseActivePlayer != null) {
            isActionPhaseActivePlayer = this.game.state.actionPhaseActivePlayer === this;
        }

        const summary = {
            cardPiles: {
                hand: null, // this.getSummaryForZone(ZoneName.Hand, activePlayer),
                outsideTheGame: null, // this.getSummaryForZone(ZoneName.OutsideTheGame, activePlayer),
                capturedZone: null, // this.getSummaryForZone(ZoneName.Capture, activePlayer),
                resources: null, // this.getSummaryForZone(ZoneName.Resource, activePlayer),
                groundArena: null, // this.getSummaryForZone(ZoneName.GroundArena, activePlayer),
                spaceArena: null, // this.getSummaryForZone(ZoneName.SpaceArena, activePlayer),
                discard: null, // this.getSummaryForZone(ZoneName.Discard, activePlayer),
                // we don't get the deck summary here, as it is not needed in the UI
            },
            disconnected: this.disconnected,
            availableResources: 0, // this.readyResourceCount,
            id: this.state.id,
            left: this.left,
            name: this.name,
            // optionSettings: this.optionSettings,
            // phase: this.game.currentPhase,  NO phases in lorcana TODO remove this??
            promptedActionWindows: this.promptedActionWindows,
            // stats: this.getStats(),
            user: safeUser,
            promptState: promptState,
            canUndo: this.game.gameObjectManager.canUndo(this),
            isActionPhaseActivePlayer,
            clock: undefined,
            numCardsInDeck: 0, // this.drawDeck?.length,
        };

        // if (this.showDeck) {
        //     state.showDeck = true;
        //     state.cardPiles.deck = this.getSummaryForZone(this.deck, activePlayer);
        // }

        // if (this.role) {
        //     state.role = this.role.getSummary(activePlayer);
        // }

        return summary;
    }
}