const path = require('path');

const buildServerRoot = path.join(process.cwd(), 'build/server');
const buildTestHelpersRoot = path.join(process.cwd(), 'build/test/helpers');
const Game = require(path.join(buildServerRoot, 'game/core/Game.js'));
const Settings = require(path.join(buildServerRoot, 'Settings.js'));
const { GameMode } = require(path.join(buildServerRoot, 'GameMode.js'));
const { PlayerInteractionWrapper } = require(path.join(buildTestHelpersRoot, 'PlayerInteractionWrapper.js'));
const Util = require('./Util.js');
const TestSetupError = require('./TestSetupError.js');

class GameFlowWrapper {
    /**
     * @param {import('../../server/utils/cardData/CardDataGetter').CardDataGetter} cardDataGetter
     * @param {any} router
     * @param {PlayerInfo} player1Info
     * @param {PlayerInfo} player2Info
     * @param {{ useActionTimer?: boolean }} options
     */
    constructor(cardDataGetter, router, player1Info, player2Info, options = {}) {
        /** @type {import('../../server/game/core/GameInterfaces.js').GameConfiguration} */
        var details = {
            name: `${player1Info.username}'s game`,
            id: '12345',
            owner: player1Info.username,
            saveGameId: 12345,
            allowSpectators: false,
            gameMode: GameMode.Core,
            players: [
                Settings.getUserWithDefaultsSet(player1Info),
                Settings.getUserWithDefaultsSet(player2Info),
            ],
            cardDataGetter,
            pushUpdate: () => true,
            buildSafeTimeout: () => undefined,
            userTimeoutDisconnect: () => undefined,
            useActionTimer: options.useActionTimer ?? false,
            preselectedFirstPlayerId: options.preselectedFirstPlayerId ?? null,
        };

        this.game = new Game(details, { router });
        this.game.started = true;

        this.player1Id = player1Info.id;
        this.player2Id = player2Info.id;

        this.player1 = new PlayerInteractionWrapper(this.game, this.game.getPlayerById(this.player1Id), this);
        this.player2 = new PlayerInteractionWrapper(this.game, this.game.getPlayerById(this.player2Id), this);
        this.allPlayers = [this.player1, this.player2];
    }

    startGameAsync() {
        return this.game.initialiseAsync();
    }

    /**
     * Moves through phases, until a certain one is reached
     * @param {String} endphase - phase in which to end
     */
    advancePhases(endphase, transitionHandler = () => undefined) {
        if (!endphase) {
            return;
        }

        while (this.game.currentPhase !== endphase) {
            this.nextPhase(transitionHandler);
        }
    }

    /**
     * Moves to the next phase of the game
     */
    nextPhase(transitionHandler = () => undefined) {
        switch (this.game.currentPhase) {
            case 'setup':
                this.skipSetupPhase();
                break;
            case 'action':
                this.moveToRegroupPhase();
                break;
            case 'ready':
                // During ready there are no prompts, so we just move to the next phase
                break;
            default:
                throw new TestSetupError(`Unknown current phase: ${this.game.currentPhase}`);
        }

        transitionHandler(this.game.currentPhase);
    }

    /**
     * Pass any remaining player actions
     */
    moveToRegroupPhase() {
        this.guardCurrentPhase('action');
        this.noMoreActions();
        this.guardCurrentPhase('ready');
    }

    /**
     * Both players pass for the rest of the action window
     */
    noMoreActions() {
        this.eachPlayerStartingWithPrompted((player) => {
            if (player.player.passedActionPhase === false) {
                player.clickPrompt('Pass');
            }
        });
    }

    /**
     * Returns true if the RollDicePrompt is currently active for any player.
     */
    isDiceRollActive() {
        return this.allPlayers.some((p) => p.hasPrompt('Roll for First Player'));
    }

    /**
     * Drives the RollDicePrompt state machine to completion so that
     * firstPlayerChooser is set and the ChooseModal can be resolved.
     */
    skipDiceRollPhase() {
        const MAX_ITERATIONS = 20;
        let iterations = 0;

        while (this.isDiceRollActive()) {
            if (++iterations > MAX_ITERATIONS) {
                throw new TestSetupError(`Dice roll did not resolve after ${MAX_ITERATIONS} attempts`);
            }

            // Step 1: have each player who still needs to roll, roll.
            for (const playerWrapper of this.allPlayers) {
                if (!playerWrapper.hasPrompt('Rolling...')) {
                    continue;
                }
                const prompt = playerWrapper.currentPrompt();
                const rollButton = prompt.buttons && prompt.buttons.find((b) => b.arg === 'roll');
                if (rollButton && !rollButton.disabled) {
                    this.game.menuButton(
                        playerWrapper.player.id,
                        rollButton.arg,
                        rollButton.uuid,
                        rollButton.command || 'menuButton'
                    );
                    this.game.continue();
                }
            }

            // Step 2: send acks for players in tieLocked or resultsLocked.
            for (const playerWrapper of this.allPlayers) {
                if (!this.isDiceRollActive()) {
                    break;
                }
                if (
                    playerWrapper.hasPrompt('It\'s a tie!') ||
                    playerWrapper.hasPrompt('Dice rolled!')
                ) {
                    const prompt = playerWrapper.currentPrompt();
                    this.game.menuButton(
                        playerWrapper.player.id,
                        'ack',
                        prompt.promptUuid,
                        'menuButton'
                    );
                    this.game.continue();
                }
            }
        }
    }

    /**
     * Skips setup phase with defaults
     */
    skipSetupPhase() {
        // Handle the dice roll prompt that runs inside ChooseFirstPlayerPhase
        // before the ChooseModal for selecting the first player.
        if (this.isDiceRollActive()) {
            this.skipDiceRollPhase();
        }

        const startingPlayer = (!!this.game.initialFirstPlayer ? this.allPlayers.find((playerWrapper) => playerWrapper.player.id === this.game.initialFirstPlayer.id) : this.player1) || this.player1;
        this.selectInitiativePlayer(startingPlayer);
        this.keepStartingHand();
    }

    selectInitiativePlayer(player) {
        const DICE_ROLL_TITLE = 'You won the dice roll. Choose the player to start:';
        const PRESELECTED_TITLE = 'You lost the previous game. Choose the player to start:';

        var promptedPlayer = this.allPlayers.find(
            (p) => p.hasPrompt(DICE_ROLL_TITLE) || p.hasPrompt(PRESELECTED_TITLE)
        );

        if (!promptedPlayer) {
            var promptString = this.allPlayers
                .map((p) => p.name + ': ' + Util.formatPrompt(p.currentPrompt(), p.currentActionTargets))
                .join('\n\n');
            throw new TestSetupError(
                `No players are being prompted with the choose-first-player prompt. Current prompts are:\n\n${promptString}`
            );
        }

        if (player === promptedPlayer) {
            promptedPlayer.clickPrompt('Yourself');
        } else {
            promptedPlayer.clickPrompt('Opponent');
        }
    }

    getPromptedPlayer(title) {
        var promptedPlayer = this.allPlayers.find((p) => p.hasPrompt(title));

        if (!promptedPlayer) {
            var promptString = this.allPlayers.map((player) => player.name + ': ' + Util.formatPrompt(player.currentPrompt(), player.currentActionTargets)).join('\n\n');
            throw new TestSetupError(`No players are being prompted with '${title}'. Current prompts are:\n\n${promptString}`);
        }

        return promptedPlayer;
    }

    /**
     * Keeps hand during prompt for conflict mulligan
     */
    keepStartingHand() {
        this.guardCurrentPhase('setup');
        this.allPlayersInInitiativeOrder().forEach((player) => player.clickPrompt('Done'));
    }

    /**
     * Asserts that the game is in the expected phase
     */
    guardCurrentPhase(phase) {
        if (this.game.currentPhase !== phase) {
            throw new TestSetupError(`Expected to be in the ${phase} phase but actually was ${this.game.currentPhase}`);
        }
    }

    allPlayersInInitiativeOrder() {
        return [...this.allPlayers].sort((playerWrapper) => (this.game.initialFirstPlayer.id === playerWrapper.player.id ? -1 : 1));
    }

    /**
     * Executes a function for each player, starting with the one prompted for action
     * @param {Function} handler - function of a player to be executed
     */
    eachPlayerStartingWithPrompted(handler) {
        const playerPromptStateToSortOrder = (player) => {
            return player.hasPrompt('Waiting for opponent to take an action or pass') ? 1 : 0;
        };

        var playersInPromptedOrder = [...this.allPlayers].sort((playerA, playerB) =>
            playerPromptStateToSortOrder(playerA) - playerPromptStateToSortOrder(playerB)
        );
        playersInPromptedOrder.forEach((player) => handler(player));
    }
}

module.exports = GameFlowWrapper;