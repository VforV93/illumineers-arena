import type { IGameObjectState } from './GameObject';
// import type { IDeckList } from '../../utils/deck/Deck';
import { GameObject } from './GameObject';
import type Game from './Game';
import type { IUser } from '../../Settings';
import { StandardActionTimer } from './actionTimer/StandardActionTimer';
import { PlayerTimeRemainingStatus, type IActionTimer } from './actionTimer/IActionTimer';
import type { Card } from './card/Card';
import { PlayType } from './Constants';
import { AlertType, EffectName, RelativePlayer, WildcardRelativePlayer, ZoneName } from './Constants';
import { NoopActionTimer } from './actionTimer/NoopActionTimer';
import type { Deck, IDeckList } from '../../utils/deck/Deck';
import type { HandZone } from './zone/HandZone';
import type { GameObjectRef } from './GameObjectBase';
import type { InkwellZone } from './zone/InkwellZone';
import type { DiscardZone } from './zone/DiscardZone';
import type { DeckZone } from './zone/DeckZone';
import type { ZoneAbstract } from './zone/ZoneAbstract';
import * as Contract from './utils/Contract';
import type { IInPlayCard } from './card/baseClasses/InPlayCard';
import type { AbilityContext } from './ability/AbilityContext';
import type { IGetMatchingCostAdjusterProperties, IRunCostAdjustmentProperties } from './cost/CostInterfaces';
import { CostAdjustType, type CostAdjuster, type ICanAdjustProperties } from './cost/CostAdjuster';
import type { ICardWithExertProperty } from './card/baseClasses/PlayableCard';
import type { PlayableZone } from './PlayableZone';

export interface IPlayerState extends IGameObjectState {
    handZone: GameObjectRef<HandZone>;
    InkwellZone: GameObjectRef<InkwellZone>;
    discardZone: GameObjectRef<DiscardZone>;
    // outsideTheGameZone: GameObjectRef<OutsideTheGameZone>;
    deckZone: GameObjectRef<DeckZone>;
    passedActionPhase: boolean;
    decklist: IDeckList;
}

export class Player extends GameObject<IPlayerState> {
    public user: IUser;
    public printedType: string;
    // TODO: INCOMPLETE
    public socket: any;
    public disconnected: boolean;
    public left: boolean;

    // TODO: Convert all Zones to Refs and let the GameStateManager keep them there alone?
    public get handZone(): HandZone {
        return this.game.gameObjectManager.get(this.state.handZone);
    }

    public get inkwellZone(): InkwellZone {
        return this.game.gameObjectManager.get(this.state.InkwellZone);
    }

    public get discardZone(): DiscardZone {
        return this.game.gameObjectManager.get(this.state.discardZone);
    }

    // public get outsideTheGameZone(): OutsideTheGameZone {
    //     return this.game.gameObjectManager.get(this.state.outsideTheGameZone);
    // }

    public get deckZone(): DeckZone {
        return this.game.gameObjectManager.get(this.state.deckZone);
    }


    public get passedActionPhase() {
        return this.state.passedActionPhase;
    }

    public set passedActionPhase(value: boolean | null) {
        this.state.passedActionPhase = value;
    }

    public get decklist(): IDeckList {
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
    private decklistNames: Deck | null;
    public readonly actionTimer: IActionTimer;
    private limitedPlayed: number;

    private costAdjusters: any[];
    private abilityMaxByIdentifier: Record<string, any>;
    public promptedActionWindows: { setup?: boolean; action: boolean; regroup: boolean };

    public optionSettings: Partial<{ autoSingleTarget: boolean }>;
    private resetTimerAtEndOfRound: boolean;
    public promptState: any;  // : PlayerPromptState
    public opponent: Player;
    private playableZones: PlayableZone[];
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

    /**
     * Returns a card in play under this player's control which matches (for uniqueness) the passed card
     * @param {import('./card/baseClasses/InPlayCard').IInPlayCard} card
     * @returns {import('./card/baseClasses/InPlayCard').IInPlayCard[]} Duplicates of passed card (does not check unique status)
     */
    public getDuplicatesInPlay(card: IInPlayCard): IInPlayCard[] {
        return this.getArenaCards().filter((otherCard) =>
            otherCard.title === card.title &&
            otherCard.subtitle === card.subtitle &&
            otherCard !== card
        );
    }

    public getArenaCards() { //  filter: IAllArenasForPlayerCardFilterProperties = {}
        return this.game.playZone.getCards({ controller: this });
    }

    public incrementActionId() {
        this._lastActionId++;
    }

    private checkPlayerTimeoutConditions(promptUuid: string, playerActionId: number) {
        return this.game.currentOpenPrompt.uuid === promptUuid &&
          playerActionId === this._lastActionId &&
          this.game.winner == null;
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
            // case ZoneName.OutsideTheGame:
            //     return this.outsideTheGameZone;
            case ZoneName.Play:
                return this.game.playZone;
            default:
                Contract.fail(`Unknown zone: ${zoneName}`);
        }
    }

    /**
     * @param {ZoneName} zoneName
     * @returns {Card[]}
     */
    public getCardsInZone(zoneName: ZoneName): Card[] {
        switch (zoneName) {
            case ZoneName.Hand:
                return this.handZone.cards;
            case ZoneName.Deck:
                Contract.assertNotNullLike(this.deckZone);
                return this.deckZone.cards;
            case ZoneName.Discard:
                return this.discardZone.cards;
            case ZoneName.Inkwell:
                return this.inkwellZone.cards;
            // case ZoneName.OutsideTheGame:
            //     return this.outsideTheGameZone.cards;
            case ZoneName.Play:
                return this.game.playZone.getCards({ controller: this });
            default:
                Contract.fail(`Unknown zone: ${zoneName}`);
        }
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

        // Default to checking if there is a zone that matches play type and includes the card
        return this.playableZones.some(
            (zone) => (!playingType || zone.playingType === playingType) && zone.includes(card)
        );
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

    public async prepareDecksAsync() {
        throw new Error('Not implemented');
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

        this.state.decklist = null;  // preparedDecklist
        await null; // TODO: fix
    }

    public async initialiseAsync() {
        this.opponent = this.game.getOtherPlayer(this);
        await this.prepareDecksAsync();
        // this.game.generateToken(this, TokenCardName.Force);
    }

    /**
     * Unregisters and removes the passed Cost Adjusters from this Player
     * @param {CostAdjuster} adjuster
     */
    public removeCostAdjuster(adjuster: CostAdjuster) {
        if (this.costAdjusters.includes(adjuster)) {
            adjuster.unregisterEvents();
            this.costAdjusters = this.costAdjusters.filter((r) => r !== adjuster);
        }
    }

    /**
     * Checks if any Cost Adjusters on this Player apply to the passed card/target, and returns the cost to play the cost if they are used.
     * Accounts for aspect penalties and any modifiers to those specifically
     * @param cost
     * @param aspects
     * @param context
     * @param properties Additional parameters for determining cost adjustment
     */
    public getAdjustedPlayCardCost(cost: number, context: AbilityContext, properties: IRunCostAdjustmentProperties = null) {  //  aspects: Aspect[]  TODO: think a way of implementing the shift
        Contract.assertNonNegative(cost);

        const card = context.source;

        // if any aspect penalties, check modifiers for them separately
        const aspectPenaltiesTotal = 0;

        // const penaltyAspects = this.getPenaltyAspects(aspects);
        // for (const penaltyAspect of penaltyAspects) {
        //     const penaltyAspectParams = { ...properties, penaltyAspect };
        //     aspectPenaltiesTotal += this.runAdjustersForAspectPenalties(2, context, penaltyAspectParams);
        // }

        const penalizedCost = cost + aspectPenaltiesTotal;
        return this.runAdjustersForCost(penalizedCost, card, context, properties);
    }

    /**
     * Runs the Adjusters for a specific cost type - either base cost or an aspect penalty - and returns the modified result
     * @param baseCost
     * @param card
     * @param target
     * @param properties Additional parameters for determining cost adjustment
     */
    public runAdjustersForCost(baseCost: number, card, context, properties: IRunCostAdjustmentProperties) {
        const matchingAdjusters = this.getMatchingCostAdjusters(context, properties);
        const costIncreases = matchingAdjusters
            .filter((adjuster) => adjuster.costAdjustType === CostAdjustType.Increase)
            .reduce((cost, adjuster) => cost + adjuster.getAmount(card, this, context), 0);
        const costDecreases = matchingAdjusters
            .filter((adjuster) => adjuster.costAdjustType === CostAdjustType.Decrease)
            .reduce((cost, adjuster) => cost + adjuster.getAmount(card, this, context), 0);

        baseCost += costIncreases;
        let reducedCost = baseCost - costDecreases;

        if (matchingAdjusters.some((adjuster) => adjuster.costAdjustType === CostAdjustType.Free)) {
            reducedCost = 0;
        }

        // run any cost adjusters that affect the "pay costs" stage last
        const payStageAdjustment = matchingAdjusters
            .filter((adjuster) => adjuster.costAdjustType === CostAdjustType.ModifyPayStage)
            .reduce((cost, adjuster) => cost + adjuster.getAmount(card, this, context, reducedCost), 0);

        reducedCost += payStageAdjustment;

        return Math.max(reducedCost, 0);
    }

    /**
     * @param context
     * @param properties Additional parameters for determining cost adjustment
     */
    public getMatchingCostAdjusters(context: AbilityContext, properties: IGetMatchingCostAdjusterProperties = null): CostAdjuster[] {
        const canAdjustProps: ICanAdjustProperties = { ...properties, isAbilityCost: !context.ability.isPlayCardAbility() };

        const allMatchingAdjusters = this.costAdjusters.concat(properties?.additionalCostAdjusters ?? [])
            .filter((adjuster) => {
                // TODO: logic to handle upgrade!!! remove if not needed
                // // TODO: Make this work with Piloting
                // if (context.stage === Stage.Cost && !context.target && context.source.isUpgrade()) {
                //     const upgrade = context.source;
                //     return context.game.getArenaUnits()
                //         .filter((unit) => upgrade.canAttach(unit, context, this))
                //         .some((unit) => adjuster.canAdjust(upgrade, context, { attachTarget: unit, ...canAdjustProps }));
                // }

                return adjuster.canAdjust(context.source, context, { attachTarget: context.target, ...canAdjustProps });
            });

        // TODO: logic to handle exploit!!! remove if not needed
        // if (properties?.ignoreExploit) {
        //     return allMatchingAdjusters.filter((adjuster) => !adjuster.isExploit());
        // }

        // const { trueAra: exploitAdjusters, falseAra: nonExploitAdjusters } =
        //             Helpers.splitArray(allMatchingAdjusters, (adjuster) => adjuster.isExploit());

        // // if there are multiple Exploit adjusters, generate a single merged one to represent the total Exploit value
        // const costAdjusters = nonExploitAdjusters;
        // if (exploitAdjusters.length > 1) {
        //     Contract.assertTrue(exploitAdjusters.every((adjuster) => adjuster.isExploit()));
        //     Contract.assertTrue(context.source.hasCost());
        //     costAdjusters.unshift(new MergedExploitCostAdjuster(exploitAdjusters, context.source, context));
        // } else {
        //     costAdjusters.unshift(...exploitAdjusters);
        // }

        return allMatchingAdjusters;
    }

    /**
     * Mark all cost adjusters which are valid for this card/target/playingType as used, and remove them if they have no uses remaining
     * @param {PlayType} playingType
     * @param {Card} card DrawCard
     * @param {AbilityContext} context
     * @param {Card=} target BaseCard
     */
    public markUsedAdjusters(playingType: PlayType, card: Card, context: AbilityContext, target: Card | undefined = null) {
        const matchingAdjusters = this.costAdjusters.filter((adjuster) => adjuster.canAdjust(card, context, { attachTarget: target }));  //  , penaltyAspect: aspects removed this!
        matchingAdjusters.forEach((adjuster) => {
            adjuster.markUsed();
            if (adjuster.isExpired()) {
                this.removeCostAdjuster(adjuster);
            }
        });
    }

    public selectDeck(deck: Deck) {
        this.decklistNames = deck;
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
     * Returns the number of resources available to spend
     */
    public get readyInksCount() {
        return this.inkwellZone.readyInkCount;
    }


    /**
     * Exhaust the specified number of resources
     * @param {number} count
     * @param {import('./card/baseClasses/PlayableOrDeployableCard').ICardWithExhaustProperty[]} [priorityResources=[]]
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
     * @param {import('./card/baseClasses/PlayableOrDeployableCard').ICardWithExhaustProperty[]} inks
     * @param {number} count
     * @returns {number}
     */
    public exertInksInList(inks: ICardWithExertProperty[], count: number): number {
        if (count < inks.length) {
            inks.slice(0, count).forEach((resource) => resource.exhaust());
            return count;
        }

        inks.forEach((ink) => ink.exhaust());  // TODO: still need to finish Exhaust -> Exert "conversion"
        return inks.length;
    }

    /**
     * @param {Card[]} cards
     */
    public setSelectableCards(cards: Card[]) {
        this.promptState.setSelectableCards(cards);
    }

    /**
     * @param {Card} card
     */
    public getCardSelectionState(card: Card) {
        return this.promptState.getCardSelectionState(card);
    }

    public getAttackerHighlightingState(card: Card) {
        return this.promptState.attackTargetingHighlightAttacker === card;
    }

    public currentPrompt() {
        return this.promptState.getState();
    }

    public setPrompt(prompt) {
        this.promptState.setPrompt(prompt);
    }

    public cancelPrompt() {
        this.promptState.cancelPrompt();
    }

    public isTopCardShown(activePlayer: Player = this) {
        if (activePlayer.drawDeck && activePlayer.drawDeck.length <= 0) {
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