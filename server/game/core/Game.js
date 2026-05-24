const EventEmitter = require('events');
const { SeedrandomRandomness } = require('./Randomness.js');

const { Player } = require('./Player.js');
const Contract = require('./utils/Contract.js');
const { AbilityContext } = require('./ability/AbilityContext.js');
const { EventWindow, TriggerHandlingMode } = require('./event/EventWindow.js');
const { SnapshotManager, UndoMode } = require('./snapshot/SnapshotManager.js');
const { PerGameUndoLimit, UnlimitedUndoLimit } = require('./snapshot/UndoLimit.js');
const { QuickUndoAvailableState, RollbackEntryPointType, RollbackRoundEntryPoint } = require('./snapshot/SnapshotInterfaces.js');
const { PhaseInitializeMode } = require('./gameSteps/phases/Phase.js');
const UndoConfirmationPrompt = require('./gameSteps/prompts/UndoConfirmationPrompt.js');
const { OngoingEffectEngine } = require('./ongoingEffect/OngoingEffectEngine.js');
const { CharacterPropertiesCard } = require('./card/propertyMixins/CharacterProperties.js');
const { LocationCard } = require('./card/LocationCard.js');
const { GamePipeline } = require('./GamePipeline.js');
const { Card } = require('./card/Card.js');
const { AlertType, EventName, GameEndReason, GameErrorSeverity, SnapshotType } = require('./Constants.js');
const { Spectator } = require('../../Spectator.js');
const { GameChat } = require('./chat/GameChat.js');
const GameOverPrompt = require('./gameSteps/prompts/GameOverPrompt.js');
const GameSystems = require('../gameSystems/GameSystemLibrary.js');
const { GameEvent } = require('./event/GameEvent.js');
const { StateWatcherRegistrar } = require('./stateWatcher/StateWatcherRegistrar.js');
const { SimpleStep } = require('./gameSteps/SimpleStep.js');
const { SetupPhase } = require('./gameSteps/phases/SetupPhase.js');
const { ChooseFirstPlayerPhase } = require('./gameSteps/phases/ChooseFirstPlayerPhase.js');
const { PhaseName } = require('./Constants.js');
const { AbilityResolver } = require('./gameSteps/AbilityResolver');
const { AbilityLimitInstance } = require('./ability/AbilityLimit.js');

const { ActionPhase } = require('./gameSteps/phases/ActionPhase.js');
const HandlerMenuPrompt = require('./gameSteps/prompts/HandlerMenuPrompt.js');
const HandlerMenuMultipleSelectionPrompt = require('./gameSteps/prompts/HandlerMenuMultipleSelectionPrompt.js');
const { GameObjectBase } = require('./GameObjectBase.js');
const Helpers = require('./utils/Helpers.js');
const { ReadyPhase } = require('./gameSteps/phases/ReadyPhase');
const { PlayZone } = require('./zone/PlayZone.js');
const { SetPhase } = require('./gameSteps/phases/SetPhase.js');
const { SelectCardPrompt } = require('./gameSteps/prompts/SelectCardPrompt.js');
const { CharacterZone } = require('./zone/CharacterZone.js');
const { LocationZone } = require('./zone/LocationZone.js');
const { ItemZone } = require('./zone/ItemZone.js');
const { DrawPhase } = require('./gameSteps/phases/DrawPhase.js');
const { DistributeAmongTargetsPrompt } = require('./gameSteps/prompts/DistributeAmongTargetsPrompt.js');
const { DisplayCardsForSelectionPrompt } = require('./gameSteps/prompts/DisplayCardsForSelectionPrompt.js');
const { validateGameConfiguration, validateGameOptions } = require('./GameInterfaces.js');
const { DisplayCardsBasicPrompt } = require('./gameSteps/prompts/DisplayCardsBasicPrompt.js');
const { DropdownListPrompt } = require('./gameSteps/prompts/DropdownListPrompt.js');
const MenuPrompt = require('./gameSteps/prompts/MenuPrompt.js');
const { Lobby } = require('../../gamenode/Lobby.js');
const { DisplayCardsWithButtonsPrompt } = require('./gameSteps/prompts/DisplayCardsWithButtonsPrompt.js');
const { DisplayCardsForOrderingPrompt } = require('./gameSteps/prompts/DisplayCardsForOrderingPrompt.js');

/**
 * Returns the first action whose uuid matches abilityUuid, or null.
 * @param {Array} actions
 * @param {string} abilityUuid
 */
function findActionByAbilityFingerprint(actions, abilityUuid) {
    return actions?.find((action) => action.abilityUuid === abilityUuid) ?? null;
}

/**
 * Pre-injects pre-selected target cards into the ability context so that
 * target resolvers skip interactive prompts when the client has already
 * provided target UUIDs.
 *
 * @param {object} action
 * @param {object} context
 * @param {string[]} targetCardUuids
 * @param {string} actionType
 * @param {object} game - game instance used to resolve card UUIDs
 */
function injectPreSelectedTargets(action, context, targetCardUuids, actionType, game) {
    if (!targetCardUuids?.length) {
        return;
    }
    switch (actionType) {
        case 'playWithSing': {
            const singerCards = targetCardUuids.map((uuid) => game.findAnyCardInAnyList(uuid)).filter(Boolean);
            if (singerCards.length > 0) {
                context.targets['cost'] = singerCards[0];
                context.preInjectedTargets = true;
            }
            break;
        }
        case 'playWithSingTogether': {
            const singerCards = targetCardUuids.map((uuid) => game.findAnyCardInAnyList(uuid)).filter(Boolean);
            if (singerCards.length > 0) {
                context.targets['cost'] = singerCards;
                context.preInjectedTargets = true;
            }
            break;
        }
        default: {
            // play, playShift, or any other action type with a direct target.
            // Use the first target resolver's name as the key — TargetResolver.resolve() reads
            // context.targets[this.name], and for single-targetResolver actions the name is
            // always 'target' (set by PlayerOrCardAbility.buildTargetResolvers).
            // Pass the full array: CardTargetResolver.setTargetResult normalises it to a single
            // card for TargetMode.Single, so the injected value must always be an array.
            const resolverName = action.targetResolvers?.[0]?.name;
            if (!resolverName) {
                break;
            }
            const targetCards = targetCardUuids.map((uuid) => game.findAnyCardInAnyList(uuid)).filter(Boolean);
            if (targetCards.length > 0) {
                context.targets[resolverName] = targetCards;
                context.preInjectedTargets = true;
            }
            break;
        }
    }
}

class Game extends EventEmitter {
    #debug;

    /** @returns { import('./snapshot/SnapshotManager').SnapshotManager } */
    get snapshotManager() {
        return this._snapshotManager;
    }

    get gameStepsSinceLastUndo() {
        return this.snapshotManager.gameStepsSinceLastUndo;
    }

    /** @returns { import('./snapshot/GameStateManager').IGameObjectRegistrar } */
    get gameObjectManager() {
        return this._snapshotManager.gameObjectManager;
    }

    /** @returns { Player | null } */
    get actionPhaseActivePlayer() {
        return this.gameObjectManager.get(this.state.actionPhaseActivePlayer);
    }

    /**
     * @argument {Player | null} value
     */
    set actionPhaseActivePlayer(value) {
        this.state.actionPhaseActivePlayer = value?.getObjectId();
    }

    get roundNumber() {
        return this.state.roundNumber;
    }

    set roundNumber(value) {
        Contract.assertNonNegative(value, 'Round number must be non-negative: ' + value);
        this.state.roundNumber = value;
    }

    get resolvedFirstPlayerChooserId() {
        return this.state.resolvedFirstPlayerChooserId;
    }

    set resolvedFirstPlayerChooserId(value) {
        this.state.resolvedFirstPlayerChooserId = value;
    }

    get allCards() {
        return this.state.allCards.map((x) => this.getCard(x));
    }

    /** @returns { Player | null } */
    get initialFirstPlayer() {
        return this.gameObjectManager.get(this.state.initialFirstPlayer);
    }

    /**
     * @argument {Player | null} value
     */
    set initialFirstPlayer(value) {
        this.state.initialFirstPlayer = value?.getObjectId();
    }

    /** @returns { Player | null } */
    get firstPlayerChooser() {
        return this.gameObjectManager.get(this.state.firstPlayerChooser);
    }

    /**
     * @argument {Player | null} value
     */
    set firstPlayerChooser(value) {
        this.state.firstPlayerChooser = value?.getObjectId();
    }

    /** @returns { Player | null } */
    get currentMulliganPlayer() {
        return this.gameObjectManager.get(this.state.currentMulliganPlayer);
    }

    /**
     * @argument {Player | null} value
     */
    set currentMulliganPlayer(value) {
        this.state.currentMulliganPlayer = value?.getObjectId();
    }

    get isDebugPipeline() {
        return this.#debug.pipeline;
    }

    get isUndoEnabled() {
        return this._snapshotManager.undoMode !== UndoMode.Disabled;
    }

    // TODO is this never used?
    get actionNumber() {
        return this.state.actionNumber;
    }

    set actionNumber(value) {
        Contract.assertNonNegative(value, 'Action number must be non-negative: ' + value);
        this.state.actionNumber = value;
    }

    get winnerNames() {
        return this.state.winnerNames;
    }

    get serializationFailure() {
        return this._serializationFailure;
    }

    get currentAbilityResolver() {
        return this.currentlyResolving.abilityResolver;
    }

    set currentAbilityResolver(value) {
        this.currentlyResolving.abilityResolver = value;
    }

    get currentActionWindow() {
        return this.currentlyResolving.actionWindow;
    }

    set currentActionWindow(value) {
        this.currentlyResolving.actionWindow = value;
    }

    get currentAttack() {
        return this.currentlyResolving.attack;
    }

    set currentAttack(value) {
        this.currentlyResolving.attack = value;
    }

    get currentEventWindow() {
        return this.currentlyResolving.eventWindow;
    }

    set currentEventWindow(value) {
        this.currentlyResolving.eventWindow = value;
    }

    /**
     * @param {import('./GameInterfaces.js').GameConfiguration} details
     * @param {import('./GameInterfaces.js').GameOptions} options
     */
    constructor(details, options) {
        super();

        Contract.assertNotNullLike(details);
        validateGameConfiguration(details);
        Contract.assertNotNullLike(options);
        validateGameOptions(options);

        /** @private @readonly @type {Lobby} */
        this._router = options.router;

        this.gameChat = new GameChat(details.pushUpdate);

        this.pipeline = new GamePipeline();
        this.id = details.id;

        this.owner = details.owner;

        this.started = false;
        this.statsUpdated = false;

        /**
         * True while {@link Lobby.replayFromSessionAsync} is feeding persisted
         * commands through the engine on container boot. UiPrompt.checkPlayerAndUuid
         * skips its UUID equality assertion when this is set, because prompt UUIDs
         * are generated per-instance (`uuid()` at construction) and therefore differ
         * between the original game and the replay.
         * @type {boolean}
         */
        this.isReplaying = false;

        this.playersAndSpectators = {};

        // SnapshotManager owns the GameStateManager registry; `this.gameObjectManager` is
        // a class-level getter that forwards to it. Order matters: this MUST come before any
        // GO-creating singleton (AbilityLimitInstance, OngoingEffectEngine, StateWatcherRegistrar)
        // because their `super(game)` calls `game.gameObjectManager.register(this)`.
        const undoMode = details.undoMode ?? UndoMode.Disabled;
        this._snapshotManager = new SnapshotManager(this, undoMode);

        // Initialise the free-undo limiter to match the configured mode: Request mode caps each
        // player to one free undo per game; Free/Disabled mode allows unlimited.
        /** @private @type {import('./snapshot/UndoLimit').UndoLimit} */
        this._freeUndoLimit = undoMode === UndoMode.Request
            ? new PerGameUndoLimit(1)
            : new UnlimitedUndoLimit();

        /** @private @type {{ gameState: any; settings: import('./snapshot/SnapshotInterfaces').IGetSnapshotSettings } | null} */
        this.preUndoStateForError = null;

        /** @type {boolean} True while an UndoConfirmationPrompt is awaiting opponent response. */
        this.undoConfirmationOpen = false;

        this.abilityLimit = new AbilityLimitInstance(this);
        this.ongoingEffectEngine = new OngoingEffectEngine(this);

        this.userTimeoutDisconnect = details.userTimeoutDisconnect;
        this.clearClaimVictory = details.clearClaimVictory || (() => {});

        // Claim victory state (set by lobby, serialized to clients)
        this.claimVictoryAvailable = false;
        this.claimVictoryTargetPlayerName = null;
        this.claimVictoryTargetPlayerId = null;
        this.claimVictoryDeadline = null;

        /** @public @readonly @type {string | undefined} Player ID who gets to choose who starts with initiative, or undefined for random selection */
        this.preselectedFirstPlayerId = details.preselectedFirstPlayerId;

        /** @private @type {boolean} */
        this._serializationFailure = false;

        /** @type {Map<string, boolean>} */
        this.playerHasBeenPrompted = new Map();

        // Two-stage tracker for Beginning-phase prompts (e.g. start-of-turn triggers like Donald
        // Duck "Perfect Gentleman"). The live flag flips to true on every setCurrentOpenPrompt and
        // is reset on StartOfReady. The frozen flag is captured when the StartOfAction phase
        // snapshot is taken — that's the snapshot the start-of-Action undo would roll back across,
        // so freezing there ensures ActionWindow's own opening prompt can't pollute the value.
        // SnapshotManager.isNoOpStartOfActionRollback reads `beginningPhaseHadPrompt` (the frozen
        // value) to decide whether the undo is meaningful or a no-op.
        this._beginningPhasePromptLive = false;
        this._beginningPhasePromptFrozen = false;

        // Debug flags, intended only for manual testing, and should always be false. Use the debug methods to temporarily flag these on.
        this.#debug = { pipeline: false };

        this.manualMode = false;
        this.gameMode = details.gameMode;

        this.currentPhase = null;
        this.buildSafeTimeoutHandler = details.buildSafeTimeout;

        this.initializeCurrentlyResolving();

        /** @private @type {boolean} */
        this._serializationFailure = false;

        /** @type { import('./snapshot/SnapshotInterfaces').IGameState } */
        this.state = {
            initialFirstPlayer: null,  // TODO: rename this to decide first player
            firstPlayerChooser: null,
            resolvedFirstPlayerChooserId: null,
            currentMulliganPlayer: null,
            actionPhaseActivePlayer: null,
            roundNumber: 0,
            allCards: [],
            actionNumber: 0,
            winnerNames: []
        };

        this.stateWatcherRegistrar = new StateWatcherRegistrar(this);
        this.movedCards = [];
        this.randomGenerator = new SeedrandomRandomness(details.rngSeed);
        this.cardDataGetter = details.cardDataGetter;

        /** @type {import('../Interfaces').IClientUIProperties} */
        this.clientUIProperties = { animationEvents: [] };

        /** Monotonically increasing sequence counter for animation events */
        this._animationEventSequence = 0;

        this.registerGlobalRulesListeners();

        details.players.forEach((player) => {
            this.playersAndSpectators[player.id] = new Player(
                player.id,
                player,
                this,
                details.useActionTimer ?? false
            );
        });

        details.spectators?.forEach((spectator) => {
            this.playersAndSpectators[spectator.id] = new Spectator(spectator.id, spectator);
        });

        this.characterZone = new CharacterZone(this);
        this.locationZone = new LocationZone(this);
        this.itemZone = new ItemZone(this);
        this.playZone = new PlayZone(this, this.characterZone, this.locationZone, this.itemZone);
        this.router = options.router;
    }

    initializeCurrentlyResolving() {
        /** @type {import('./GameInterfaces.js').ICurrentlyResolving} */
        this.currentlyResolving = {
            abilityResolver: null,
            actionWindow: null,
            attack: null,
            eventWindow: null,
            openPrompt: null
        };
    }

    /**
     * Adds a message to the in-game chat e.g 'Robin draws 1 card'
     * @param {String} message to display (can include {i} references to args)
     * @param {Array} args to match the references in @string
     */
    addMessage() {
        // @ts-expect-error
        this.gameChat.addMessage(...arguments);
        // console.log(...arguments);
    }

    /**
     * Appends an animation event to the clientUIProperties log.
     * Called by game steps to record events for the frontend animation system.
     * @param {any} eventWithoutMeta
     */
    addAnimationEvent(eventWithoutMeta) {
        const { randomUUID } = require('crypto');
        /** @type {import('../Interfaces').IAnimationEvent} */
        const event = {
            id: randomUUID(),
            sequence: ++this._animationEventSequence,
            ...eventWithoutMeta,
        };
        this.clientUIProperties.animationEvents.push(event);
    }

    /**
         * Checks if a player is a spectator
         * param {Player | Spectator} player  TODO: fix this
         * @returns {player is Spectator}
         */
    isSpectator(player) {
        return player.constructor === Spectator;
    }

    /**
     * Build a timeout that will log an error on failure and not crash the server process
     * @param {() => void} callback function to call when timeout hits
     * @param {number} delayMs
     * @param {string} errorMessage message to log on error (error details will be added automatically)
     * @returns {NodeJS.Timeout} reference to timeout object
     */
    buildSafeTimeout(callback, delayMs, errorMessage) {
        return this.buildSafeTimeoutHandler(callback, delayMs, errorMessage);
    }

    get messages() {
        return this.gameChat.messages;
    }

    /**
     * returns last N gameChat log messages excluding player chat messages.
     * @param {number} maxEntries - maximum number of entries to return (default 100)
     */
    getLogMessages(maxEntries = 500) {
        let filteredMessages = this.gameChat.messages.filter((messageEntry) => {
            const message = messageEntry.message;

            // Check if it's an alert message (these should be included)
            if (typeof message === 'object' && message !== null && 'alert' in message) {
                return true;
            }

            // We need this long check since the first element of message[0] can be String | String[] | object with type | []
            if (Array.isArray(message) && message.length > 0) {
                const firstElement = message[0];
                if (typeof firstElement === 'object' && firstElement && 'type' in firstElement && 'type' in firstElement && firstElement['type'] === 'playerChat') {
                    return false;
                }
            }
            return true;
        });

        if (maxEntries != null) {
            Contract.assertPositiveNonZero(maxEntries);
            filteredMessages = filteredMessages.slice(-maxEntries);
        }

        return filteredMessages;
    }

    /**
     * Checks if a player is a player
     * param {Player | Spectator} player  TODO: fix this
     * @returns {player is Player}
     */
    isPlayer(player) {
        return !this.isSpectator(player);
    }

    /**
     * Checks whether a player/spectator is still in the game
     * @param {String} playerName
     * @returns {Boolean}
     */
    hasPlayerNotInactive(playerName) {
        const player = this.playersAndSpectators[playerName];
        if (!player) {
            return false;
        }

        return !this.isPlayer(player) || !player.left;
    }

    /**
     * Reports errors from the game engine back to the router, optionally halting the game if the error is severe.
     * @param {Error} error
     * @param {GameErrorSeverity} severity
     */
    reportError(error, severity = GameErrorSeverity.Normal) {
        this.router.handleError(this, error, severity);
    }

    /**
     * Reports that game state serialization failed.
     * Sends an error report and cleans up the game, as the game is now in an invalid state.
     * @param {Error} error
     * @returns {never}
     */
    reportSerializationFailure(error) {
        // if we've already seen a serialization failure, we may be in an infinite loop while try to report it, so just throw
        if (this._serializationFailure) {
            throw error;
        }

        this._serializationFailure = true;

        this.router.handleSerializationFailure(this, error);

        // we won't reach here, this is just to make TS happy about the return type
        throw error;
    }

    /**
     * Adds a message to in-game chat with a graphical icon
     * @param {AlertType} type
     * @param {String} message to display (can include {i} references to args)
     * @param {Array} args to match the references in @string
     */
    addAlert(type, message, ...args) {
        this.gameChat.addAlert(type, message, ...args);
    }

    getActivePlayer() {
        return this.currentPhase === PhaseName.Action ? this.actionPhaseActivePlayer : this.initialFirstPlayer;
    }

    /**
     * Get all players (not spectators) in the game
     * @returns {Player[]}
     */
    getPlayers() {
        return Object.values(this.playersAndSpectators).filter((player) => this.isPlayer(player));
    }

    /**
     * @param {string} playerId
     * @returns {Player}
     */
    getPlayerById(playerId) {
        Contract.assertHasProperty(this.playersAndSpectators, playerId);

        let player = this.playersAndSpectators[playerId];
        Contract.assertNotNullLike(player, `Player with id ${playerId} not found`);
        Contract.assertTrue(this.isPlayer(player), `Player ${player.name} is a spectator`);

        return player;
    }

    /**
     * Gets a player other than the one passed (usually their opponent)
     * @param {Player} player
     * @returns {Player}
     */
    getOtherPlayer(player) {
        var otherPlayer = this.getPlayers().find((p) => {
            return p.name !== player.name;
        });

        return otherPlayer;
    }

    /**
     * Adds a step to the pipeline queue
     * @template {import('./gameSteps/IStep.js').IStep} TStep
     * @param {TStep} step
     * @returns {TStep}
     */
    queueStep(step) {
        this.pipeline.queueStep(step);
        return step;
    }

    /**
     * Creates an EventWindow which will open windows for each kind of triggered
     * ability which can respond any passed events, and execute their handlers.
     * @param events
     * @param {TriggerHandlingMode} triggerHandlingMode
     * @returns {EventWindow}
     */
    openEventWindow(events, triggerHandlingMode = TriggerHandlingMode.PassesTriggersToParentWindow) {
        if (!Array.isArray(events)) {
            events = [events];
        }
        return this.queueStep(new EventWindow(this, events, triggerHandlingMode));
    }

    /**
    * Queues a "sub-window" for events on the current {@link EventWindow}. Subwindows run after that window's
    * "then" / "if you do" steps (see EventWindow pipeline), typically for framework defeat (banish).
    */
    addSubwindowEvents(events) {
        Contract.assertNotNullLike(this.currentEventWindow, 'addSubwindowEvents called outside any active event window');
        this.currentEventWindow.addSubwindowEvents(events);
    }

    /**
     * Returns all cards which matching the passed predicated function from either players arenas
     * @param {(card: Card) => boolean} predicate - card => Boolean
     * @returns {Array} Array of DrawCard objects
     */
    findAnyCardsInPlay(predicate = () => true) {
        return this.playZone.getCards({ condition: predicate });
    }

    /** @param {Player} player */
    onActionTimerExpired(player) {
        // Stop the expired player's timer so it's in a clean state.
        // Without this, subsequent UiPrompt.setPrompt() calls would try to resume()
        // the timer and throw because it's in an invalid expired state (endTime in past, pauseTime null).
        // The player can continue playing with no timer; it resets when they pass their turn.
        player.actionTimer.stop();

        // Lobby's userTimeoutDisconnect activates the claim victory window and adds its own alert
        this.userTimeoutDisconnect(player.id);
        return null;
    }

    /**
     * This function is called from the client whenever a card is clicked
     * @param {String} sourcePlayerId - id of the clicking player
     * @param {String} cardId - uuid of the card clicked
     */
    cardClicked(sourcePlayerId, cardId) {
        var player = this.getPlayerById(sourcePlayerId);

        if (!player) {
            return;
        }

        var card = this.findAnyCardInAnyList(cardId);

        if (!card) {
            return;
        }

        // Check to see if the current step in the pipeline is waiting for input
        this.pipeline.handleCardClicked(player, card);
    }

    /**
     * Handles a direct action request from the client (e.g. drag-and-drop quest).
     * Auto-dispatched by Lobby via onGameMessage.
     * @param {String} playerId
     * @param {Object} payload - { sourceCardUuid, actionType, targetCardUuids? }
     */
    directAction(playerId, payload) {
        const player = this.getPlayerById(playerId);
        if (!player || player !== this.actionPhaseActivePlayer) {
            return;
        }

        const { sourceCardUuid, actionType, targetCardUuids = [], abilityUuid } = payload;
        const sourceCard = this.findAnyCardInAnyList(sourceCardUuid);
        if (!sourceCard) {
            return;
        }

        // When an abilityUuid is provided, translate it to a stable fingerprint (title + playType)
        // via the legal-activated-abilities map that ActionWindow stored on the player.
        // getPlayCardActions() creates fresh instances on every call (no UUID cache), so we cannot
        // match action.uuid directly. Titles are fixed strings set at construction time and are
        // stable across calls. playType is stored alongside title to guard against title collisions
        // between two alternate-play actions that happen to share the same display string.
        let abilityEntry = null;
        if (abilityUuid) {
            const legalAbilities = player.getLegalActivatedAbilitiesForCard(sourceCardUuid);
            abilityEntry = findActionByAbilityFingerprint(legalAbilities, abilityUuid);
            if (!abilityEntry) {
                return;
            }
        }

        const legalActions = sourceCard.getActions().filter((action) => {
            if (action.meetsRequirements(action.createContext(player)) !== '') {
                return false;
            }
            if (abilityEntry) {
                const titleMatches = action.title === abilityEntry.title;
                const playTypeMatches = abilityEntry.playType == null || /** @type {any} */ (action).playType === abilityEntry.playType;
                return titleMatches && playTypeMatches;
            }
            return action.getActionType() === actionType;
        });

        if (legalActions.length === 0) {
            return;
        }

        const action = legalActions[0];
        const context = action.createContext(player);

        injectPreSelectedTargets(action, context, targetCardUuids, actionType, this);

        // Route through the ActionWindow's resolveAbility wrapper so the post-resolution step
        // that calls complete() is queued. Calling Game.resolveAbility directly would skip that
        // step and leave the action window permanently open (same player's turn forever).
        if (this.currentActionWindow) {
            this.currentActionWindow.resolveDirectAction(context);
        } else {
            this.resolveAbility(context);
        }
    }

    /**
    * Quests all questable characters controlled by the active player.
     * Called from the client via the Lobby socket command routing.
     * @param {String} playerId - id of the requesting player
     */
    questAll(playerId) {
        const player = this.getPlayerById(playerId);
        if (player && this.currentActionWindow) {
            this.currentActionWindow.handleQuestAll(player);
        }
    }

    /**
     * Checks if the game has a winner, a player has reached their lore threshold or a tie game
     */
    checkWinCondition() {
        const winningPlayer = this.getPlayers().filter((player) => player.lore >= player.loreToWin);
        if (winningPlayer.length === 1) {
            this.endGame(winningPlayer[0], GameEndReason.GameRules);
        } else if (winningPlayer.length === 2) { // tie game - both players win
            this.endGame(this.getActivePlayer(), GameEndReason.GameRules);
        }
    }

    /**
     * Display message declaring victory for one player, and record stats for
     * the game
     * @param {Player | Player[]} winnerPlayers
     * @param {GameEndReason} reasonCode
     */
    endGame(winnerPlayers, reasonCode) {
        this.gameEndReason = reasonCode;

        if (this.state.winnerNames.length > 0) {
            // A winner has already been determined. This means the players have chosen to continue playing after game end. Do not trigger the game end again.
            return;
        }

        for (const player of this.getPlayers()) {
            player.actionTimer.stop();

            // Lock end-of-game state: any rollback past this snapshot must require confirmation,
            // so a player can't silently undo the game's end.
            this.snapshotManager.setRequiresConfirmationToRollbackCurrentSnapshot(player.id);
        }

        // Clear claim victory state if active (e.g. game ended via lore win while claim window was open)
        if (this.claimVictoryAvailable) {
            this.clearClaimVictory();
        }

        /**
         * TODO we currently set the winner here as to send the winner via gameState.
         * TODO this will likely change when we decide on how the popup will look like separately
         * TODO from the preference popup
         */
        const winners = Helpers.asArray(winnerPlayers);
        if (winners.length > 1) {
            winners.forEach((w) => this.state.winnerNames.push(w.name));
            this.addMessage('The game ends in a draw');
        } else {
            this.state.winnerNames.push(winners[0].name);
            this.addMessage('{0} has won the game', winnerPlayers);
        }
        this.finishedAt = new Date();
        this._router.handleGameEnd();
        // this.router.gameWon(this, reason, winner);
        // TODO Tests failed since this.router doesn't exist for them we use an if statement to unblock.
        // TODO maybe later on we could have a check here if the environment test?
        if (typeof this.router.sendGameState === 'function') {
            this.router.sendGameState(this); // call the function if it exists
        } else {
            this.queueStep(new GameOverPrompt(this));
        }
    }

    selectDeck(playerId, deck) {
        let player = this.getPlayerById(playerId);
        if (player) {
            player.selectDeck(deck);
        }
    }

    /**
     * Called when a player clicks Shuffle Deck on the conflict deck menu in
     * the client
     * @param {String} playerId
     * @param {AbilityContext} context
     */
    shuffleDeck(playerId, context = null) {
        let player = this.getPlayerById(playerId);
        if (player) {
            player.shuffleDeck(context);
        }
    }

    getCurrentOpenPrompt() {
        return this.currentlyResolving.openPrompt;
    }

    /** @param {any} currentPrompt */
    setCurrentOpenPrompt(currentPrompt) {
        if (currentPrompt) {
            for (const player of this.getPlayers()) {
                // Track which players have been prompted
                // Note: activeCondition may not be accessible if it's protected
                try {
                    if (typeof currentPrompt.activeCondition === 'function' && currentPrompt.activeCondition(player)) {
                        this.playerHasBeenPrompted.set(player.id, true);
                    }
                } catch (e) {
                    // If we can't call activeCondition, just mark the player as prompted
                    this.playerHasBeenPrompted.set(player.id, true);
                }
            }

            // Flip the live tracker on every prompt. The phase scoping (only count
            // Ready/Set/Draw) is enforced by reset at StartOfReady and freeze at
            // StartOfAction, so we don't need to check currentPhase here — and
            // checking it would miss bag-queued trigger prompts that resolve after
            // currentPhase has already advanced.
            this._beginningPhasePromptLive = true;
        }

        this.currentlyResolving.openPrompt = currentPrompt;
    }

    /**
     * Called by SnapshotManager.addQuickStartOfPhaseSnapshots when Ready's start-of-phase quick
     * snapshot is taken — starts a fresh tracking window for the new turn's Beginning phase.
     */
    resetBeginningPhasePromptTracking() {
        this._beginningPhasePromptLive = false;
        this._beginningPhasePromptFrozen = false;
    }

    /**
     * Called by SnapshotManager.takeSnapshot when Action's start-of-phase snapshot is taken —
     * captures whether any prompt opened during Ready/Set/Draw, then resets the live tracker so
     * ActionWindow's own prompt (which fires right after this) can't retroactively flip the
     * frozen value.
     */
    freezeBeginningPhasePromptTracking() {
        this._beginningPhasePromptFrozen = this._beginningPhasePromptLive;
        this._beginningPhasePromptLive = false;
    }

    /** Frozen view of whether the most recent Ready/Set/Draw produced a prompt. */
    get beginningPhaseHadPrompt() {
        return this._beginningPhasePromptFrozen;
    }

    resetPromptedPlayersTracking() {
        this.playerHasBeenPrompted.clear();
    }

    /**
     * Called by SnapshotManager when moving to a new snapshottable timepoint. Clears any
     * per-timepoint tracking state (currently the prompted-players map) so that
     * `hasBeenPrompted(player)` correctly reports prompts that happen AT or AFTER the new
     * timepoint, not stale ones from before. Mirrors forceteki's `Game.resetForNewTimepoint`.
     */
    resetForNewTimepoint() {
        this.resetPromptedPlayersTracking();
        for (const player of this.getPlayers()) {
            player.hasResolvedAbilityThisTimepoint = false;
        }
    }

    /**
     * Returns true if the given player has been prompted during the current snapshottable
     * timepoint. Used by Phase.takeActionSnapshotsForPromptedPlayers to decide whether an
     * end-of-phase Action snapshot is warranted.
     * @param {Player} player
     */
    hasBeenPrompted(player) {
        return !!this.playerHasBeenPrompted.get(player.id);
    }

    /**
     * Prompts a player with a multiple choice menu
     * @param {Player} player
     * @param {Object} properties - see handlermenuprompt.js
     */
    promptWithHandlerMenu(player, properties) {
        Contract.assertNotNullLike(player);

        if (properties.multiSelect) {
            this.queueStep(new HandlerMenuMultipleSelectionPrompt(this, player, properties));
        } else {
            this.queueStep(new HandlerMenuPrompt(this, player, properties));
        }
    }

    /**
     *  @param {Player} player
     *  param {import('./gameSteps/PromptInterfaces.js').IDisplayCardsBasicPromptProperties} properties
     */
    promptDisplayCardsBasic(player, properties) {
        Contract.assertNotNullLike(player);
        this.queueStep(new DisplayCardsBasicPrompt(this, player, properties));
    }

    /**
     * Prompts a player with a menu for selecting a string from a list of options
     * @param {Player} player
     * param {import('./gameSteps/prompts/DropdownListPrompt.js').IDropdownListPromptProperties} properties
     */
    promptWithDropdownListMenu(player, properties) {
        Contract.assertNotNullLike(player);

        this.queueStep(new DropdownListPrompt(this, player, properties));
    }

    /**
     * Prompts a player to click a card
     * @param {Player} player
     * @param {import('./gameSteps/PromptInterfaces.js').ISelectCardPromptProperties} properties - see selectcardprompt.js
     */
    promptForSelect(player, properties) {
        Contract.assertNotNullLike(player);

        this.queueStep(new SelectCardPrompt(this, player, properties));
    }

    /**
     * Prompt for distributing healing or damage among target cards.
     * Response data must be returned via {@link Game.statefulPromptResults}.
     *
     * param {import('./gameSteps/PromptInterfaces.js').IDistributeAmongTargetsPromptProperties} properties
     */
    promptDistributeAmongTargets(player, properties) {
        Contract.assertNotNullLike(player);
        this.queueStep(new DistributeAmongTargetsPrompt(this, player, properties));
    }

    /**
     * This function is called by the client whenever a player clicks a button
     * in a prompt
     * @param {String} playerId
     * @param {String} arg - arg property of the button clicked
     * @param {String} uuid - unique identifier of the prompt clicked
     * @param {String} method - method property of the button clicked
     * @returns {Boolean} this indicates to the server whether the received input is legal or not
     */
    menuButton(playerId, arg, uuid, method) {
        var player = this.getPlayerById(playerId);

        // check to see if the current step in the pipeline is waiting for input
        return this.pipeline.handleMenuCommand(player, arg, uuid, method);
    }

    /**
     * This function is called by the client whenever a player clicks a "per card" button
     * in a prompt (e.g. Inferno Four prompt). See {@link DisplayCardsWithButtonsPrompt}.
     * @param {String} playerId
     * @param {String} arg - arg property of the button clicked
     * @param {String} uuid - unique identifier of the prompt clicked
     * @param {String} method - method property of the button clicked
     * @returns {Boolean} this indicates to the server whether the received input is legal or not
     */
    perCardMenuButton(playerId, arg, cardUuid, uuid, method) {
        var player = this.getPlayerById(playerId);

        // check to see if the current step in the pipeline is waiting for input
        return this.pipeline.handlePerCardMenuCommand(player, arg, cardUuid, uuid, method);
    }

    /**
     * Gets the results of a "stateful" prompt from the frontend. This is for more
     * involved prompts such as distributing damage / healing that require the frontend
     * to gather some state and send back, instead of just individual clicks.
     * @param {import('./gameSteps/PromptInterfaces.js').IStatefulPromptResults} result
     * @param {String} uuid - unique identifier of the prompt clicked
     */
    statefulPromptResults(playerId, result, uuid) {
        var player = this.getPlayerById(playerId);

        // check to see if the current step in the pipeline is waiting for input
        return this.pipeline.handleStatefulPromptResults(player, result, uuid);
    }

    /**
     * This function is called by the client when a player clicks an action window
     * toggle in the settings menu
     * @param {String} playerId
     * @param {String} windowName - the name of the action window being toggled
     * @param {Boolean} toggle - the new setting of the toggle
     */
    togglePromptedActionWindow(playerId, windowName, toggle) {
        var player = this.getPlayerById(playerId);
        if (!player) {
            return;
        }

        player.promptedActionWindows[windowName] = toggle;
    }

    /**
     * This function is called by the client when a player clicks an option setting
     * toggle in the settings menu
     * @param {String} playerId
     * @param {String} settingName - the name of the setting being toggled
     * @param {Boolean} toggle - the new setting of the toggle
     */
    toggleOptionSetting(playerId, settingName, toggle) {
        var player = this.getPlayerById(playerId);
        if (!player) {
            return;
        }

        player.optionSettings[settingName] = toggle;
    }

    toggleManualMode(playerName) {
        // this.chatCommands.manual(playerName);
    }

    /*
     * Sets up Player objects, creates allCards, starts the game pipeline
     */
    async initialiseAsync() {
        // Serial player init (not Promise.all) so GameObject UUIDs are assigned in a
        // deterministic order. Each Player.initialiseAsync builds the player's deck via
        // async Mongo lookups (variant card prefs) — running them in parallel means
        // card-construction interleaving depends on Mongo response timing, which breaks
        // replay-log resume: the persisted command log references UUIDs from the
        // original game's interleaving, but a fresh replay would assign different ones.
        for (const player of this.getPlayers()) {
            await player.initialiseAsync();
        }

        this.state.allCards = this.getPlayers().reduce(
            (cards, player) => {
                return cards.concat(player.decklist.allCards);
            },
            []
        );

        // Initialize action timers for both players
        // Start and then pause them so they're ready to be resumed by prompts
        for (const player of this.getPlayers()) {
            player.actionTimer.start();
            player.actionTimer.pause();
        }

        this.resolveGameState(true);
        this.pipeline.initialise([new ChooseFirstPlayerPhase(this), new SetupPhase(this), new SimpleStep(this, () => this.beginRound(), 'beginRound')]);

        this.playStarted = true;
        this.startedAt = new Date();

        this.continue();
    }

    /*
     * Adds each of the game's main phases to the pipeline
     * @returns {undefined}
     */
    beginRound() {
        let isFirstRound = false;
        if (this.actionPhaseActivePlayer == null) {
            isFirstRound = true;
            this.actionPhaseActivePlayer = this.initialFirstPlayer;
        }

        this.queueSimpleStep(() => {
            this.actionPhaseActivePlayer.passedActionPhase = false;
        }, 'resetPassedActionPhase');

        this.createEventAndOpenWindow(EventName.OnBeginRound, null, {}, TriggerHandlingMode.ResolvesTriggers);
        this.queueSimpleStep(() => {
            if (this.actionPhaseActivePlayer === this.initialFirstPlayer) {
                this.roundNumber++;
            }
        }, 'incrementRoundNumber');
        // Hide inked-this-turn cards for the active player at the start of their own turn
        this.queueSimpleStep(() => {
            this.actionPhaseActivePlayer.inkwellZone.hideInkedThisTurnCards();
        }, 'hideInkedThisTurnCards');
        if (!isFirstRound) {
            this.queueStep(new ReadyPhase(this));
            this.queueStep(new SetPhase(this));
            this.queueStep(new DrawPhase(this));
        }
        this.queueStep(new ActionPhase(this, () => this.getNextActionNumber() /* , this.snapshotManager */)); // TODO

        this.queueSimpleStep(() => this.roundEnded(), 'roundEnded');
        if (this.actionPhaseActivePlayer != null) {
            this.queueSimpleStep(() => {
                this.rotateActivePlayer();
            }, 'rotatePlayerAtRoundStart');
        }
        // Remove the recursive call that was causing infinite loop
        this.queueSimpleStep(() => this.beginRound(), 'beginRound');
    }

    roundEnded() {
        this.createEventAndOpenWindow(EventName.OnRoundEnded, null, {}, TriggerHandlingMode.ResolvesTriggers);

        // // at end of round, any tokens (except the Force tokens) in outsideTheGameZone are removed completely  TODO???
        // for (const player of this.getPlayers()) {
        //     for (const token of player.outsideTheGameZone.cards.filter((card) => card.isToken() && !card.isForceToken())) {
        //         this.removeTokenFromPlay(token);
        //     }
        // }
        this.queueSimpleStep(() => this.emit(EventName.OnRoundEndedCleanup, { name: EventName.OnRoundEndedCleanup }), 'roundEndedCleanup');
    }

    getNextActionNumber() {
        this.actionNumber++;
        return this.actionNumber;
    }

    /**
     * Creates a step which calls a handler function
     * @param {() => void} handler - () => void
     * @param {string} stepName
     */
    queueSimpleStep(handler, stepName) {
        this.pipeline.queueStep(new SimpleStep(this, handler, stepName));
    }


    /**
     * Resolves a card ability
     * @param {AbilityContext} context - see AbilityContext.js
     * @param {string[]} [ignoredRequirements=[]]
     * @returns {AbilityResolver}
     */
    resolveAbility(context, ignoredRequirements = []) {
        let resolver = new AbilityResolver(this, context, false, null, null, ignoredRequirements);
        this.queueStep(resolver);
        return resolver;
    }

    /**
     * Creates a game GameEvent, and opens a window for it.
     * @param {String} eventName
     * @param {AbilityContext} context - context for this event. Uses getFrameworkContext() to populate if null
     * @param {Object} params - parameters for this event
     * @param {TriggerHandlingMode} triggerHandlingMode - whether the EventWindow should make its own TriggeredAbilityWindow to resolve
     * after its events and any nested events
     * @param {(event: GameEvent) => void} handler - (GameEvent + params) => undefined
     * returns {GameEvent} - this allows the caller to track GameEvent.resolved and
     * tell whether or not the handler resolved successfully
     */
    createEventAndOpenWindow(eventName, context = null, params = {}, triggerHandlingMode = TriggerHandlingMode.PassesTriggersToParentWindow, handler = () => undefined) {
        let event = new GameEvent(eventName, context ?? this.getFrameworkContext(), params, handler);
        this.openEventWindow([event], triggerHandlingMode);
        return event;
    }

    /**
     * Directly emits an event to all listeners (does NOT open an event window)
     * @param {String} eventName
     * @param {AbilityContext} context - Uses getFrameworkContext() to populate if null
     * @param {Object} params - parameters for this event
     */
    emitEvent(eventName, context = null, params = {}) {
        let event = new GameEvent(eventName, context ?? this.getFrameworkContext(), params);
        this.emit(event.name, event);
    }

    /**
     * @param {Player} player
     * @returns {AbilityContext}
     */
    getFrameworkContext(player = null) {
        return new AbilityContext({ game: this, player: player });
    }

    resolveGameState(hasChanged = false, events = []) {
        // first go through and enable / disabled abilities for cards that have been moved in or out of the arena
        for (const movedCard of this.movedCards) {
            movedCard.resolveAbilitiesForNewZone();
        }
        this.movedCards = [];

        if (events.length > 0) {
            // check for any delayed effects which need to fire
            this.ongoingEffectEngine.checkDelayedEffects(events);
        }

        // check for a game state change (recalculating attack stats if necessary)
        if (
            // (!this.currentAttack && this.ongoingEffectEngine.resolveEffects(hasChanged)) ||
            this.ongoingEffectEngine.resolveEffects(hasChanged) || hasChanged
        ) {
            this.checkWinCondition();
            // if the state has changed, check for:

            // - any defeated units
            this.findAnyCardsInPlay((card) => card.isCharacter()).forEach((card) => card.checkDefeatedByOngoingEffect());
        }
    }

    continue() {
        this.pipeline.continue(this);
    }

    /**
     * Registers that a card has been moved to a different zone and therefore requires updating in the
     * next call to resolveGameState
     * @param {Card} card
     */
    registerMovedCard(card) {
        this.movedCards.push(card);
    }

    /**
     * @template {GameObjectBase} T
     * @param {import('./snapshot/GameStateManager').GameObjectLookup<T>} gameRef
     * @returns {T | null}
     */
    getCard(gameRef) {
        return this.gameObjectManager.get(gameRef);
    }

    /**
 * @template {GameObjectBase} T
 * @param {import('./snapshot/GameStateManager').GameObjectLookup<T>} gameRef
 * @returns {T | null}
 */
    getFromRef(gameRef) {
        return this.gameObjectManager.get(gameRef);
    }

    // /*
    //  * This information is sent to the client
    //  */
    getState(notInactivePlayerId) {
        try {
            if (this._serializationFailure) {
                const activePlayer = this.playersAndSpectators[notInactivePlayerId];
                return {
                    messages: [`A severe server error has occurred and made this game unplayable. This incident has been reported to the dev team. Please feel free to reach out on Discord to provide additional details (game id ${this.id}).`],
                    playerUpdate: activePlayer ? activePlayer.name : 'Unknown',
                    id: this.id,
                    owner: this.owner,
                    players: {},
                    phase: this.currentPhase,
                    clientUIProperties: {},
                    spectators: [],
                    winners: [],
                };
            }

            let activePlayer = this.playersAndSpectators[notInactivePlayerId];  // || new AnonymousSpectator();
            let playerState = {};
            if (this.started) {
                for (const player of this.getPlayers()) {
                    playerState[player.id] = player.getStateSummary(activePlayer);
                }

                const gameState = {
                    playerUpdate: activePlayer ? activePlayer.name : 'Unknown',
                    id: this.id,
                    manualMode: this.manualMode,
                    owner: this.owner,
                    players: playerState,
                    phase: this.currentPhase,
                    messages: this.gameChat.messages,
                    clientUIProperties: this.clientUIProperties,
                    spectators: this.getSpectators().map((spectator) => {
                        return {
                            id: spectator.id,
                            name: spectator.name
                        };
                    }),
                    started: this.started,
                    gameMode: this.gameMode,
                    winners: this.winnerNames,
                    undoEnabled: this.isUndoEnabled,
                    claimVictoryAvailable: this.claimVictoryAvailable,
                    claimVictoryTargetPlayerName: this.claimVictoryTargetPlayerName,
                    claimVictoryTargetPlayerId: this.claimVictoryTargetPlayerId,
                    claimVictoryDeadline: this.claimVictoryDeadline,
                };

                // Convert nulls to undefined so JSON.stringify strips them (reduces payload size)
                Helpers.convertNullToUndefinedRecursiveInPlace(gameState);

                return gameState;
            }
            return {};
        } catch (e) {
            this.reportSerializationFailure(e);
        }
    }

    join(socketId, user) {
        if (this.started || this.getPlayers().length === 2) {
            return false;
        }

        this.playersAndSpectators[user.username] = new Player(socketId, user, this);

        return true;
    }

    // --- AUTO-GENERATED STUBS FOR MISSING METHODS ---

    /**
     * Get all players currently shifted cards
     * @param {Player} player
     * @returns {Array}
     */
    getAllShiftedCards(player) {
        return this.findAnyCardsInPlay((card) => card.isCharacter() && card.owner === player)
            .flatMap((card) => (card.shiftZoneRef ? card.shiftZone.cards : []));
    }

    /**
     * Get all player's faceup(facedown `false`) cards under other cards
     * @param {Player} player
     * @returns {Array}
     */
    getAllFaceupCardsUnder(player) {
        return this.findAnyCardsInPlay((card) => card.owner === player).flatMap((card) => (card.underZone?.cards.filter((c) => !c.facedown) ?? []));
    }

    /**
     * Returns the Player object (not spectator) for a name
     * @param {String} playerName
     * @returns {Player}
     */
    getPlayerByName(playerName) {
        const player = this.getPlayers().find((player) => player.name === playerName);
        if (player) {
            return player;
        }

        throw new Error(`Player with name ${playerName} not found`);
    }

    /**
     * Attach the lobby user object to a player. This preserves authentication
     * information needed for end-of-game stats updates after the user may have
     * been removed from the lobby.
     * @param {string} playerId - The player ID
     * @param {any} lobbyUser - The User object from the lobby
     */
    attachLobbyUser(playerId, lobbyUser) {
        const player = this.getPlayerById(playerId);
        player.setLobbyUser(lobbyUser);
    }

    /**
     * Idempotent variant of {@link attachLobbyUser}. Used by the lobby's reconnect
     * path after a game restore (`replayFromSessionAsync` skips the initial
     * attachment because no socket-bound User exists at boot), so the first
     * reconnect must wire it up while subsequent reconnects must not re-trigger
     * the "already set" assertion.
     * @param {string} playerId
     * @param {any} lobbyUser
     * @returns {boolean} true if a new attachment happened, false if already attached
     */
    attachLobbyUserIfMissing(playerId, lobbyUser) {
        if (!Object.prototype.hasOwnProperty.call(this.playersAndSpectators, playerId)) {
            return false;
        }
        const player = this.playersAndSpectators[playerId];
        if (!this.isPlayer(player)) {
            return false;
        }
        if (player.lobbyUser) {
            return false;
        }
        player.setLobbyUser(lobbyUser);
        return true;
    }

    /**
     * Get all players (not spectators) with the first player at index 0
     * @returns {Player[]} Array of Player objects
     */
    getPlayersInInitiativeOrder() {
        return this.getPlayers().sort((a) => (a === this.initialFirstPlayer ? -1 : 1));
    }

    /**
     * Get all players and spectators in the game
     * @returns {{[key: string]: Player | Spectator}} {name1: Player, name2: Player, name3: Spectator}
     */
    getPlayersAndSpectators() {
        return this.playersAndSpectators;
    }

    /**
     * Get all spectators in the game
     * @returns {Spectator[]} Array of Spectator objects
     */
    getSpectators() {
        return Object.values(this.playersAndSpectators).filter((player) => this.isSpectator(player));
    }

    registerGlobalRulesListeners() {
        CharacterPropertiesCard.registerRulesListeners(this);
        LocationCard.registerRulesListeners(this);
    }

    /**
     * Handles end of action phase priority pass. Player rotation now happens at the beginning of the next round.
     */
    rotateActivePlayer() {
        this.createEventAndOpenWindow(
            EventName.OnPassActionPhasePriority,
            null,
            { player: this.actionPhaseActivePlayer, actionWindow: this },
            TriggerHandlingMode.ResolvesTriggers,
            () => {
                // Clear claim victory state if active (player passed their turn, game continues)
                if (this.claimVictoryAvailable) {
                    this.clearClaimVictory();
                }

                // Rotate active player
                this.actionPhaseActivePlayer = this.actionPhaseActivePlayer.opponent;

                // Prepare timers for the opponent (who will become active at round start)
                this.actionPhaseActivePlayer.opponent.actionTimer.start();
                this.actionPhaseActivePlayer.opponent.actionTimer.pause();
            }
        );
    }

    setRandomSeed(seed) {
        throw new Error('setRandomSeed: not implemented');
    }

    findAnyCardInPlayByUuid(cardId) {
        throw new Error('findAnyCardInPlayByUuid: not implemented');
    }

    /**
     * Returns the card with matching uuid from anywhere in the game
     * @param {String} cardId
     * @returns BaseCard
     */
    findAnyCardInAnyList(cardId) {
        return this.allCards.find((card) => card.uuid === cardId);
    }

    findAnyCardsInAnyList(predicate) {
        throw new Error('findAnyCardsInAnyList: not implemented');
    }

    isTraitInPlay(trait) {
        throw new Error('isTraitInPlay: not implemented');
    }

    //  TODO: do not use this, ise getPlayCards
    getArenaCards(filter) {  // getPlayCards?
        throw new Error('getArenaCards: not implemented');
    }

    getArenaUnits(filter) {  // getPlayCharacters?
        throw new Error('getArenaUnits: not implemented');
    }

    // add getPlayLocations and getPlayItems??

    getArenaUpgrades(filter) {
        throw new Error('getArenaUpgrades: not implemented');
    }

    // TODO: do not use this, use hasSomePlayCard
    hasSomeArenaCard(filter) {
        throw new Error('hasSomeArenaCard: not implemented');
    }

    hasSomePlayCard(filter) {
        return this.playZone.hasSomeCard(filter);
    }

    hasSomeArenaUnit(filter) {
        throw new Error('hasSomeArenaUnit: not implemented');
    }

    // TODO: No need of this, just get the playzone
    getArena(arenaName) {
        throw new Error('getArena: not implemented');
    }

    get actions() {
        return GameSystems;
    }

    restartAllActionTimers() {
        throw new Error('restartAllActionTimers: not implemented');
    }

    onPlayerAction(playerId) {
        const player = this.getPlayerById(playerId);

        player.incrementActionId();
    }


    changeStat(playerId, stat, value) {
        throw new Error('changeStat: not implemented');
    }

    /**
     * This function is called by the client every time a player enters a chat message
     * @param {String} playerId
     * @param {String} message
     */
    chat(playerId, message) {
        var player = this.getPlayerById(playerId);
        var args = message.split(' ');

        if (!player) {
            return;
        }

        // if (!this.isSpectator(player)) {
        //     if (this.chatCommands.executeCommand(player, args[0], args)) {
        //         this.resolveGameState(true);
        //         return;
        //     }

        //     let card = _.find(this.shortCardData, (c) => {
        //         return c.name.toLowerCase() === message.toLowerCase() || c.id.toLowerCase() === message.toLowerCase();
        //     });

        //     if (card) {
        //         this.gameChat.addChatMessage(player, { message: this.gameChat.formatMessage('{0}', [card]) });

        //         return;
        //     }
        // }

        if (!this.isSpectator(player)) {
            this.gameChat.addChatMessage(player, message);
        }
    }

    /**
     * This is called by the client when a player clicks 'Concede'
     * @param {String} playerId
     */
    concede(playerId) {
        var player = this.getPlayerById(playerId);

        if (!player) {
            return;
        }

        this.addMessage('{0} concedes the game', player);

        var otherPlayer = this.getOtherPlayer(player);

        if (otherPlayer) {
            this.endGame(otherPlayer, GameEndReason.Concede);
        }
    }

    promptWithMenu(player, contextObj, properties) {
        Contract.assertNotNullLike(player);

        this.queueStep(new MenuPrompt(this, player, contextObj, properties));
    }

    /**
     *  @param {Player} player
     *  @param {import('./gameSteps/PromptInterfaces.js').IDisplayCardsWithButtonsPromptProperties} properties
     */
    promptDisplayCardsWithButtons(player, properties) {
        Contract.assertNotNullLike(player);

        this.queueStep(new DisplayCardsWithButtonsPrompt(this, player, properties));
    }

    promptDisplayCardsForSelection(player, properties) {
        Contract.assertNotNullLike(player);

        this.queueStep(new DisplayCardsForSelectionPrompt(this, player, properties));
    }

    promptDisplayCardsForOrdering(player, properties) {
        Contract.assertNotNullLike(player);

        this.queueStep(new DisplayCardsForOrderingPrompt(this, player, properties));
    }

    watch(socketId, user) {
        // Check if spectators are allowed (you may want to add this property to the constructor)
        // if (!this.allowSpectators) {
        //     return false;
        // }

        this.playersAndSpectators[user.username] = new Spectator(socketId, user);
        this.addMessage('{0} has joined the game as a spectator', this.playersAndSpectators[user.username]);

        return true;
    }

    leave(playerName) {  // is this used?
        var player = this.playersAndSpectators[playerName];

        if (!player) {
            return;
        }

        this.addMessage('{0} has left the game', player);

        if (this.isSpectator(player) || !this.started) {
            delete this.playersAndSpectators[playerName];
        } else {
            player.left = true;

            if (!this.finishedAt) {
                this.finishedAt = new Date();
            }
        }
    }

    disconnect(playerName) {  // is this used?
        var player = this.playersAndSpectators[playerName];

        if (!player) {
            return;
        }

        this.addMessage('{0} has disconnected', player);

        if (this.isSpectator(player)) {
            delete this.playersAndSpectators[playerName];
        } else {
            player.disconnected = true;
            player.socket = undefined;
        }
    }

    failedConnect(playerName) {  // is this used?
        var player = this.playersAndSpectators[playerName];

        if (!player) {
            return;
        }

        if (this.isSpectator(player) || !this.started) {
            delete this.playersAndSpectators[playerName];
        } else {
            this.addMessage('{0} has failed to connect to the game', player);

            player.disconnected = true;

            if (!this.finishedAt) {
                this.finishedAt = new Date();
            }
        }
    }

    reconnect(socket, playerName) {  // is this used?
        var player = this.getPlayerByName(playerName);
        if (!player) {
            return;
        }

        player.id = socket.id;
        player.socket = socket;
        player.disconnected = false;

        this.addMessage('{0} has reconnected', player);
    }

    /** @param {*} costAdjuster */
    removeCostAdjusterFromAll(costAdjuster) {  // is this used?
        for (const player of this.getPlayers()) {
            player.removeCostAdjuster(costAdjuster);
        }
    }


    /**
     * Toggles whether quick undo requests require opponent confirmation. When enabled, switches the
     * SnapshotManager to {@link UndoMode.Request} and limits the requesting player to a single free
     * undo per game; disabling restores unlimited free undos under {@link UndoMode.Free}.
     * @param {boolean} enabled
     */
    setUndoConfirmationRequired(enabled) {
        if (
            (enabled && this._snapshotManager.undoMode === UndoMode.Request) ||
            (!enabled && this._snapshotManager.undoMode !== UndoMode.Request)
        ) {
            return;
        }

        this._snapshotManager.setUndoConfirmationRequired(enabled);
        this._freeUndoLimit = enabled
            ? new PerGameUndoLimit(1)
            : new UnlimitedUndoLimit();
    }

    /**
     * @param {string} playerId
     * @returns {number}
     */
    countAvailableActionSnapshots(playerId) {
        Contract.assertNotNullLike(playerId);
        return this._snapshotManager.countAvailableActionSnapshots(playerId);
    }

    /**
     * @param {string} playerId
     * @returns {number}
     */
    countAvailableManualSnapshots(playerId) {
        Contract.assertNotNullLike(playerId);
        return this._snapshotManager.countAvailableManualSnapshots(playerId);
    }

    /**
     * @param {PhaseName.Action | PhaseName.Ready} phaseName
     * @returns {number}
     */
    countAvailablePhaseSnapshots(phaseName) {
        Contract.assertNotNullLike(phaseName);
        return this._snapshotManager.countAvailablePhaseSnapshots(phaseName);
    }

    /**
     * Takes a manual snapshot of the current game state for the given player.
     * @param {Player} player
     * @returns {number} Snapshot id, or -1 if undo is disabled.
     */
    takeManualSnapshot(player) {
        if (this.isUndoEnabled) {
            Contract.assertHasProperty(player, 'id', 'Player must have an id to take a manual snapshot');
            return this._snapshotManager.takeSnapshot({ type: SnapshotType.Manual, playerId: player.id });
        }
        return -1;
    }

    /**
     * Performs the actual rollback. Public `rollbackToSnapshot(playerId, settings)` (added in
     * PR 36.3) invokes this after handling confirmation prompts and free-undo accounting.
     *
     * @protected
     * @param {import('./snapshot/SnapshotInterfaces').IGetSnapshotSettings} settings
     * @param {(() => import('./snapshot/SnapshotInterfaces').IRollbackResult) | null} [rollbackHandler]
     * @returns {boolean} True on successful rollback. False if undo is disabled or the rollback handler reports failure.
     */
    rollbackToSnapshotInternal(settings, rollbackHandler = null) {
        if (!this.isUndoEnabled) {
            return false;
        }

        let rollbackResult;
        try {
            this.preUndoStateForError = { gameState: this.captureGameState('any'), settings };

            rollbackResult = rollbackHandler ? rollbackHandler() : this._snapshotManager.rollbackTo(settings);

            if (!rollbackResult.success) {
                return false;
            }

            this.postRollbackOperations(rollbackResult.entryPoint);

            // TODO(PR 36.3+): wire `_router.handleUndoGameEnd` once router undo support lands.
            // if (rollbackResult.rolledPastGameEnd) { this.router.handleUndoGameEnd?.(); }

            return rollbackResult.success;
        } catch (error) {
            if (process.env.NODE_ENV !== 'test') {
                this.reportSevereRollbackFailure(error);
            }
            throw error;
        } finally {
            this.preUndoStateForError = null;
        }
    }

    /**
     * Logs and escalates a rollback failure that left the engine in an unrecoverable state.
     * Tests rethrow so the failure surfaces in the spec output.
     * @param {Error} error
     */
    reportSevereRollbackFailure(error) {
        if (process.env.NODE_ENV === 'test') {
            throw error;
        }

        this.reportError(error, GameErrorSeverity.SevereHaltGame);
    }

    /**
     * Rebuilds the game pipeline at the rollback entry point so play can resume.
     * @param {import('./snapshot/SnapshotInterfaces').IRollbackEntryPoint} entryPoint
     */
    postRollbackOperations(entryPoint) {
        Contract.assertNotNullLike(entryPoint);
        this.pipeline.clearSteps();
        this.initializeCurrentlyResolving();
        if (entryPoint.type === RollbackEntryPointType.Setup) {
            this.initializePipelineForSetup(entryPoint.entryPoint);
        } else if (entryPoint.type === RollbackEntryPointType.Round) {
            this.initializePipelineForRound(entryPoint.entryPoint);
        } else {
            Contract.fail(`Unknown rollback entry point type: ${/** @type {*} */ (entryPoint).type}`);
        }
        this.pipeline.continue(this);
    }

    /**
     * Rebuilds the pipeline so game play continues from the setup phase. Called by
     * {@link postRollbackOperations} when rolling back into setup.
     *
     * @param {import('./snapshot/SnapshotInterfaces').RollbackSetupEntryPoint | null} [rollbackEntryPoint]
     */
    initializePipelineForSetup(rollbackEntryPoint = null) {
        const setupPhaseInitializeMode = rollbackEntryPoint == null
            ? PhaseInitializeMode.Normal
            : PhaseInitializeMode.RollbackToWithinPhase;

        this.pipeline.initialise([
            new SetupPhase(this, setupPhaseInitializeMode),
            new SimpleStep(this, () => this.beginRound(), 'beginRound')
        ]);
    }

    /**
     * Rebuilds the pipeline so game play continues from the current round. Called by
     * {@link postRollbackOperations} when rolling back into a round (Ready/Action).
     *
     * Phase initializeMode is derived from the entry point:
     * - StartOf{Phase} → RollbackToStartOfPhase
     * - Within{Phase}  → RollbackToWithinPhase
     * - EndOf{Phase}   → RollbackToEndOfPhase
     *
     * Per-phase skip-already-done-work logic ships in PR 36.6+; for now phases just store the mode.
     *
     * @param {import('./snapshot/SnapshotInterfaces').RollbackRoundEntryPoint | null} [rollbackEntryPoint]
     */
    initializePipelineForRound(rollbackEntryPoint = null) {
        const isRollback = rollbackEntryPoint != null;
        const isFirstRound = this.actionPhaseActivePlayer == null;
        if (isFirstRound) {
            this.actionPhaseActivePlayer = this.initialFirstPlayer;
        }

        // Skip Ready/Set/Draw when:
        // - rolling back to anything in the Action phase (those phases already happened pre-snapshot)
        // - on the first round (no Ready/Set/Draw before round 1's action phase)
        const skipReadySetDraw =
            rollbackEntryPoint === RollbackRoundEntryPoint.StartOfActionPhase ||
            rollbackEntryPoint === RollbackRoundEntryPoint.WithinActionPhase ||
            rollbackEntryPoint === RollbackRoundEntryPoint.EndOfActionPhase ||
            isFirstRound;

        // Skip the round-start hooks (OnBeginRound event, increment round, hide inked) on rollback;
        // they already fired for this round before the snapshot was taken.
        const includeRoundStart = !isRollback;

        const steps = [];

        if (includeRoundStart) {
            steps.push(new SimpleStep(this, () => {
                this.actionPhaseActivePlayer.passedActionPhase = false;
            }, 'resetPassedActionPhase'));

            steps.push(new SimpleStep(this, () => {
                this.createEventAndOpenWindow(EventName.OnBeginRound, null, {}, TriggerHandlingMode.ResolvesTriggers);
            }, 'onBeginRound'));

            steps.push(new SimpleStep(this, () => {
                if (this.actionPhaseActivePlayer === this.initialFirstPlayer) {
                    this.roundNumber++;
                }
            }, 'incrementRoundNumber'));

            steps.push(new SimpleStep(this, () => {
                this.actionPhaseActivePlayer.inkwellZone.hideInkedThisTurnCards();
            }, 'hideInkedThisTurnCards'));
        }

        if (!skipReadySetDraw) {
            steps.push(new ReadyPhase(this, this._readyPhaseInitializeMode(rollbackEntryPoint)));
            steps.push(new SetPhase(this));
            steps.push(new DrawPhase(this));
        }
        steps.push(new ActionPhase(this, () => this.getNextActionNumber(), this._actionPhaseInitializeMode(rollbackEntryPoint)));

        steps.push(new SimpleStep(this, () => this.roundEnded(), 'roundEnded'));
        steps.push(new SimpleStep(this, () => {
            this.rotateActivePlayer();
        }, 'rotatePlayerAtRoundStart'));
        steps.push(new SimpleStep(this, () => this.beginRound(), 'beginRound'));

        this.pipeline.initialise(steps);
    }

    /**
     * @private
     * @param {import('./snapshot/SnapshotInterfaces').RollbackRoundEntryPoint | null} rollbackEntryPoint
     * @returns {PhaseInitializeMode}
     */
    _readyPhaseInitializeMode(rollbackEntryPoint) {
        switch (rollbackEntryPoint) {
            case RollbackRoundEntryPoint.StartOfReadyPhase:
                return PhaseInitializeMode.RollbackToStartOfPhase;
            case RollbackRoundEntryPoint.WithinReadyPhase:
                return PhaseInitializeMode.RollbackToWithinPhase;
            case RollbackRoundEntryPoint.EndOfReadyPhase:
                return PhaseInitializeMode.RollbackToEndOfPhase;
            default:
                return PhaseInitializeMode.Normal;
        }
    }

    /**
     * @private
     * @param {import('./snapshot/SnapshotInterfaces').RollbackRoundEntryPoint | null} rollbackEntryPoint
     * @returns {PhaseInitializeMode}
     */
    _actionPhaseInitializeMode(rollbackEntryPoint) {
        switch (rollbackEntryPoint) {
            case RollbackRoundEntryPoint.StartOfActionPhase:
                return PhaseInitializeMode.RollbackToStartOfPhase;
            case RollbackRoundEntryPoint.WithinActionPhase:
                return PhaseInitializeMode.RollbackToWithinPhase;
            case RollbackRoundEntryPoint.EndOfActionPhase:
                return PhaseInitializeMode.RollbackToEndOfPhase;
            default:
                return PhaseInitializeMode.Normal;
        }
    }

    /**
     * Reports whether the requesting player has a quick-undo snapshot available, and under what
     * condition it can be used. Mirrors forceteki's tri-state: free / request / blocked.
     * @param {string} playerId
     * @returns {QuickUndoAvailableState}
     */
    hasAvailableQuickSnapshot(playerId) {
        Contract.assertNotNullLike(playerId);

        if (this.undoConfirmationOpen) {
            return QuickUndoAvailableState.WaitingForConfirmation;
        }

        const player = this.getPlayerById(playerId);

        // Lorcana divergence from forceteki: turns are multi-action and only the
        // active player acts during the Action phase. Hide undo for the inactive
        // player during their opponent's turn — rolling back a stale cross-turn
        // snapshot would rewind the opponent's whole turn, which is never the
        // intent. Setup/Mulligan phases are excluded so both players can undo
        // their own setup choices.
        if (
            this.currentPhase === PhaseName.Action &&
            this.actionPhaseActivePlayer != null &&
            this.actionPhaseActivePlayer.id !== playerId
        ) {
            return QuickUndoAvailableState.NoSnapshotAvailable;
        }

        // Hide undo during Setup/Ready/Set/Draw.
        //
        // Setup: initiative selection, starting-hand deal, and the sequential
        // mulligan prompt are all transient setup choices — rolling back across
        // them is more confusing than useful (the mulligan IS the do-over), and
        // accepting an undo request from the waiting player during a
        // SequentialMulliganPrompt would roll back across the deal and leave the
        // prompt re-queued against an empty hand.
        //
        // Ready/Set/Draw: without this gate the button briefly reappears for
        // both players between two passes that end a round — currentPhase leaves
        // Action, the active-player check above stops firing, and the
        // snapshot-only checks pass against the StartOfReady quick snapshot
        // until the next Action phase suppresses it again. The start-of-Action
        // undo (after a Beginning-phase trigger prompt) still rolls back across
        // these phases — players just don't see the button while they run.
        if (
            this.currentPhase === PhaseName.Setup ||
            this.currentPhase === PhaseName.Ready ||
            this.currentPhase === PhaseName.Set ||
            this.currentPhase === PhaseName.Draw
        ) {
            return QuickUndoAvailableState.NoSnapshotAvailable;
        }

        if (!this._snapshotManager.hasAvailableQuickSnapshot(playerId)) {
            return QuickUndoAvailableState.NoSnapshotAvailable;
        }

        const rollbackInformation = this._snapshotManager.getRollbackInformation({ type: SnapshotType.Quick, playerId });
        if (this.confirmationRequiredForRollback(playerId, rollbackInformation)) {
            return player.undoRequestsBlocked ? QuickUndoAvailableState.UndoRequestsBlocked : QuickUndoAvailableState.RequestUndoAvailable;
        }

        return QuickUndoAvailableState.FreeUndoAvailable;
    }

    /**
     * Public entry point. Returns true on success or when the engine has prompted the opponent for
     * confirmation; returns false if the request is blocked (undo disabled, a confirmation prompt
     * is already open, undo requests blocked for this player, or rollback failed).
     * @param {string} playerId
     * @param {import('./snapshot/SnapshotInterfaces').IGetSnapshotSettings} settings
     * @returns {boolean}
     */
    rollbackToSnapshot(playerId, settings) {
        if (!this.isUndoEnabled) {
            return false;
        }

        if (this.undoConfirmationOpen) {
            return false;
        }

        const player = this.getPlayerById(playerId);
        const rollbackInformation = this._snapshotManager.getRollbackInformation(settings);

        let message;
        switch (settings.type) {
            case SnapshotType.Manual:
                message = 'a previous bookmark';
                break;
            case SnapshotType.Phase:
                message = `the start of the ${settings.phaseName} phase (round ${this.roundNumber})`;
                break;
            case SnapshotType.Quick:
                message = `their ${rollbackInformation.isSameTimepoint ? 'current' : 'previous'} action`;
                break;
            case SnapshotType.Action:
                message = 'their previous action';
                break;
            default:
                Contract.fail(`Unknown snapshot type: ${/** @type {*} */ (settings).type}`);
        }

        const rollbackHandler = this._snapshotManager.buildRollbackHandler(settings);

        const performRollback = () => {
            const result = this.rollbackToSnapshotInternal(settings, rollbackHandler);
            if (!result) {
                return false;
            }
            this.addAlert(AlertType.Notification, '{0} has rolled back to {1}', player, message);
            return true;
        };

        if (this.confirmationRequiredForRollback(playerId, rollbackInformation)) {
            if (player.undoRequestsBlocked) {
                return false;
            }

            let undoTypePromptMessage = message;
            if (settings.type !== SnapshotType.Quick && settings.type !== SnapshotType.Action) {
                undoTypePromptMessage = `to ${message}`;
            }
            this.undoConfirmationOpen = true;
            this.addAlert(AlertType.Notification, '{0} has requested to undo', player);
            this.queueStep(new UndoConfirmationPrompt(this, player.opponent, undoTypePromptMessage, performRollback));
            return true;
        }

        const result = performRollback();
        if (result) {
            this._freeUndoLimit.incrementUses(playerId);
        }
        return result;
    }

    /**
     * Decides whether a rollback request requires opponent confirmation: limited free undos,
     * snapshot-flagged reveal events, or opponent ability resolutions since the last timepoint.
     * @private
     * @param {string} playerId
     * @param {import('./snapshot/SnapshotInterfaces').ICanRollBackResult} rollbackInformation
     * @returns {boolean}
     */
    confirmationRequiredForRollback(playerId, rollbackInformation) {
        if (this._snapshotManager.undoMode !== UndoMode.Request) {
            return false;
        }

        if (rollbackInformation.requiresConfirmation || this._freeUndoLimit.hasReachedLimit(playerId)) {
            return true;
        }

        const player = this.getPlayerById(playerId);
        const opponent = player.opponent;

        // Active player rolling back their own action phase action — never reveals opponent info.
        if (this.currentPhase === PhaseName.Action && this.actionPhaseActivePlayer === player) {
            return false;
        }

        return !!opponent.hasResolvedAbilityThisTimepoint;
    }

    debug(settings, fcn) {
        throw new Error('debug: not implemented');
    }

    debugPipeline(fcn) {
        throw new Error('debugPipeline: not implemented');
    }

    /**
     * Captures the current game state for a bug report
     * @param {string} reportingPlayer
     * @returns {import('../Interfaces').ISerializedGameState} A simplified game state representation
     */
    captureGameState(reportingPlayer) {
        if (!this) {
            return {
                error: 'game not found'
            };
        }
        const players = this.getPlayers();
        if (players.length !== 2) {
            return {
                error: `invalid number of players: ${players.length}`
            };
        }
        let player1, player2;

        switch (reportingPlayer) {
            case players[0].id:
                player1 = players[0];
                player2 = players[1];
                break;
            case players[1].id:
                player1 = players[1];
                player2 = players[0];
                break;
            case 'any':
                player1 = players[0];
                player2 = players[1];
                break;
            default:
                Contract.fail(`Reporting player ${reportingPlayer} is not a player in this game`);
        }

        return {
            phase: this.currentPhase,
            player1: Helpers.safeSerialize(this, () => player1.capturePlayerState('player1'), null),
            player2: Helpers.safeSerialize(this, () => player2.capturePlayerState('player2'), null),
        };
    }

    filterCardFromList(removeCard, list) {
        throw new Error('filterCardFromList: not implemented');
    }

    initialiseTokens(tokenCardsData) {
        throw new Error('initialiseTokens: not implemented');
    }

    checkTokenDataProvided(tokenTypeNames, tokenCardsData) {
        throw new Error('checkTokenDataProvided: not implemented');
    }

    generateToken(player, tokenName, additionalProperties) {
        throw new Error('generateToken: not implemented');
    }

    removeTokenFromPlay(token) {
        throw new Error('removeTokenFromPlay: not implemented');
    }
    // --- END AUTO-GENERATED STUBS ---
}

module.exports = Game;