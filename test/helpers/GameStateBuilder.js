const fs = require('fs');
const path = require('path');

const buildServerRoot = path.join(process.cwd(), 'build/server');
const { UnitTestCardDataGetter } = require(path.join(buildServerRoot, 'utils/cardData/UnitTestCardDataGetter.js'));
const { DeckValidator } = require(path.join(buildServerRoot, 'utils/deck/DeckValidator.js'));
const { LorcanaGameFormat } = require(path.join(buildServerRoot, 'LorcanaGameFormat.js'));
const DeckBuilder = require('./DeckBuilder.js');
const GameFlowWrapper = require('./GameFlowWrapper.js');

const { ZoneName } = require(path.join(buildServerRoot, 'game/core/Constants.js'));
const Util = require('./Util');
const TestSetupError = require('./TestSetupError.js');

class GameStateBuilder {
    constructor() {
        const directory = 'test/json';
        if (!fs.existsSync(directory)) {
            throw new TestSetupError(`Json card definitions folder ${directory} not found, please run 'npm run get-cards'`);
        }

        this.proxiedGameFlowWrapperMethods = [
            'advancePhases',
            'startGameAsync',
            'selectInitiativePlayer',
            'skipDiceRollPhase',
            'keepStartingHand',
        ];
        this.cardDataGetter = new UnitTestCardDataGetter(directory);
        this.deckBuilder = new DeckBuilder(this.cardDataGetter);

        const allCardsData = [];
        for (const cardId of this.cardDataGetter.cardIds) {
            allCardsData.push(this.cardDataGetter.getCardSync(cardId));
        }
        this.deckValidator = new DeckValidator(allCardsData, this.cardDataGetter.setCodeMap, this.cardDataGetter.constructedLegalityCardMap);
    }


    /**
     * @param {any} toObj
     * @param {GameFlowWrapper} gameFlowWrapper
     * @param {DeckBuilder} deckBuilder
     * @param {string} player1Name
     * @param {string} player2Name
     */
    attachTestInfoToObj(toObj, gameFlowWrapper, player1Name, player2Name) {
        const game = gameFlowWrapper.game;

        toObj.game = game;
        toObj.player1Object = game.getPlayerByName(player1Name);
        toObj.player2Object = game.getPlayerByName(player2Name);
        toObj.player1 = gameFlowWrapper.player1;
        toObj.player2 = gameFlowWrapper.player2;
        toObj.player1Name = player1Name;
        toObj.player2Name = player2Name;

        // attach the game flow wrapper methods directly to the object so they can be called like e.g. 'toObj.setDamage()`
        this.proxiedGameFlowWrapperMethods.forEach((method) => {
            toObj[method] = (...args) => gameFlowWrapper[method].apply(gameFlowWrapper, args);
        });
    }


    /**
     * @param {LorcanaSetupTestOptions} setupTestOptions
     * @param {import('../../server/utils/cardData/CardDataGetter').CardDataGetter} cardDataGetter
     * @param {any} router
     * @param {PlayerInfo} player1Info
     * @param {PlayerInfo} player2Info
     * @param {{ useActionTimer?: boolean }} gameFlowWrapperOptions
     * @param {import('../../server/utils/user/User').User} [lobbyUser1] - Optional lobby user for player 1 (enables variant preferences in test games)
     * @param {import('../../server/utils/user/User').User} [lobbyUser2] - Optional lobby user for player 2 (enables variant preferences in test games)
     * @returns {Game}
     */
    async setUpTestGameAsync(setupTestOptions, cardDataGetter, router, player1Info, player2Info, gameFlowWrapperOptions = {}, lobbyUser1, lobbyUser2) {
        const gameFlowWrapper = new GameFlowWrapper(
            cardDataGetter,
            router,
            player1Info,
            player2Info,
            gameFlowWrapperOptions
        );

        const testContext = {};
        this.attachTestInfoToObj(testContext, gameFlowWrapper, player1Info.username, player2Info.username);
        await this.setupGameStateAsync(testContext, setupTestOptions, lobbyUser1, lobbyUser2);

        return gameFlowWrapper.game;
    }

    /**
     * @param {LorcanaTestContext} context
     * @param {LorcanaSetupTestOptions} options
     * @param {import('../../server/utils/user/User').User} [lobbyUser1]
     * @param {import('../../server/utils/user/User').User} [lobbyUser2]
     */
    async setupGameStateAsync(context, options = {}, lobbyUser1, lobbyUser2) {
        // Set defaults
        if (!options.player1) {
            options.player1 = {};
        }
        if (!options.player2) {
            options.player2 = {};
        }

        // validate supplied parameters
        this.validateTopLevelOptions(options);
        this.validatePlayerOptions(options.player1, 'player1', options.phase);
        this.validatePlayerOptions(options.player2, 'player2', options.phase);

        context.game.gameMode = LorcanaGameFormat.Core;

        if (options.player1.isFirstPlayer) {
            context.game.isFirstPlayer = context.player1Object;
        } else if (options.player2.isFirstPlayer) {
            context.game.isFirstPlayer = context.player2Object;
        }

        const player1OwnedCards = options.player1;
        const player2OwnedCards = options.player2;

        if (options.hasOwnProperty('autoSingleTarget')) {
            const autoSingleTarget = !!options.autoSingleTarget;
            context.player1Object.user.settings.optionSettings.autoSingleTarget = autoSingleTarget;
            context.player2Object.user.settings.optionSettings.autoSingleTarget = autoSingleTarget;
        }

        if (options.hasOwnProperty('enableConfirmationToUndo')) {
            context.game.setUndoConfirmationRequired(!!options.enableConfirmationToUndo);
        }

        // Set lobby users so that variant preferences are loaded when building cards (e.g. enchanted artwork for dev players)
        if (lobbyUser1) {
            context.player1Object.setLobbyUser(lobbyUser1);
        }
        if (lobbyUser2) {
            context.player2Object.setLobbyUser(lobbyUser2);
        }

        // pass decklists to players. they are initialized into real card objects in the startGame() call
        const [deck1, namedCards1, resources1, drawDeck1] = this.deckBuilder.customDeck(1, player1OwnedCards, options.phase);
        const [deck2, namedCards2, resources2, drawDeck2] = this.deckBuilder.customDeck(2, player2OwnedCards, options.phase);

        context.player1.selectDeck(deck1);
        context.player2.selectDeck(deck2);

        // each player object will convert the card names to real cards on start
        await context.startGameAsync();

        if (options.phase !== 'setup') {
            context.player1.player.promptedActionWindows[options.phase] = true;
            context.player2.player.promptedActionWindows[options.phase] = true;

            // Advance the phases to the specified
            context.advancePhases(options.phase, options.phaseTransitionHandler);
        } else {
            // Set action window prompt
            context.player1.player.promptedActionWindows['action'] = true;
            context.player2.player.promptedActionWindows['action'] = true;
        }

        // return all zone cards to deck and then set them below
        context.player1.moveAllNonBaseZonesToRemoved();
        context.player2.moveAllNonBaseZonesToRemoved();

        if (options.phase !== 'setup') {
            context.player1.player.addLore(options.player1.lore || 0);
            context.player2.player.addLore(options.player2.lore || 0);
            // Resources
            context.player1.setInkwellCards(resources1, [ZoneName.OutsideTheGame]);
            context.player2.setInkwellCards(resources2, [ZoneName.OutsideTheGame]);
            // Arenas
            const player1Characters = [
                ...(options.player1.character || []).flatMap((character) => character.shift || []),
                ...(options.player1.character || []),
                ...(options.player1.location || []).flatMap((location) => location.characterIn || [])
            ];
            context.player1.setCharacters(player1Characters, [ZoneName.OutsideTheGame]);

            const player2Characters = [
                ...(options.player2.character || []).flatMap((character) => character.shift || []),
                ...(options.player2.character || []),
                ...(options.player2.location || []).flatMap((location) => location.characterIn || [])
            ];
            context.player2.setCharacters(player2Characters, [ZoneName.OutsideTheGame]);

            context.player1.setLocations(options.player1.location, [ZoneName.OutsideTheGame]);
            context.player2.setLocations(options.player2.location, [ZoneName.OutsideTheGame]);
            context.player1.setItems(options.player1.item, [ZoneName.OutsideTheGame]);
            context.player2.setItems(options.player2.item, [ZoneName.OutsideTheGame]);

            // Hand + discard
            context.player1.setHand(options.player1.hand, ['outsideTheGame']);
            context.player2.setHand(options.player2.hand, ['outsideTheGame']);
            context.player1.setDiscard(options.player1.discard, ['outsideTheGame']);
            context.player2.setDiscard(options.player2.discard, ['outsideTheGame']);
        }

        // Deck
        context.player1.setDeck(drawDeck1, [ZoneName.OutsideTheGame]);
        context.player2.setDeck(drawDeck2, [ZoneName.OutsideTheGame]);

        // add named cards to context for easy reference (allows us to do "context.<cardName>")
        // note that if cards map to the same property name (i.e., same title), then they won't be added
        const cardNamesAsProperties = this.convertNonDuplicateCardNamesToProperties(
            [context.player1, context.player2],
            [namedCards1, namedCards2],
        );

        context.cardPropertyNames = [];
        cardNamesAsProperties.forEach((card) => {
            context[card.propertyName] = card.cardObj;
            context.cardPropertyNames.push(card.propertyName);
        });

        Util.refreshGameState(context.game);

        // Refresh the snapshot history so it reflects the post-setup state. Without this, manual
        // snapshots taken inside `undoIt`/`rollback()` stamp the pre-setup StartOfPhase snapshot,
        // and rolling back reverts the test helper's hand/inkwell/character placements. Mirrors
        // forceteki's GameStateBuilder.setupGameStateAsync.
        if (options.phase !== 'setup' && context.game.isUndoEnabled) {
            const { SnapshotType, PhaseName } = require('../../server/game/core/Constants');
            const { SnapshotTimepoint } = require('../../server/game/core/snapshot/SnapshotInterfaces');

            context.game.snapshotManager.clearAllSnapshots();
            context.game.state.actionNumber = 0;

            context.game.snapshotManager.moveToNextTimepoint(SnapshotTimepoint.StartOfPhase);
            context.game.snapshotManager.takeSnapshot({
                type: SnapshotType.Phase,
                phaseName: context.game.currentPhase
            });

            context.game.snapshotManager.moveToNextTimepoint(SnapshotTimepoint.Action);
            context.game.snapshotManager.takeSnapshot({
                type: SnapshotType.Action,
                playerId: context.game.actionPhaseActivePlayer?.id ?? context.game.getPlayers()[0].id
            });

            // currentPhase=Action StartOfPhase snapshot is the canonical anchor for action-phase
            // tests; ensure prompted-player tracking starts clean too.
            context.game.resetPromptedPlayersTracking?.();
        }

        this.attachAbbreviatedContextInfo(context, context);
    }

    /**
     *
     * @param {LorcanaTestContext} fromContext
     * @param {any} toObj
     */
    attachAbbreviatedContextInfo(fromContext, toObj) {
        const names = fromContext.cardPropertyNames;
        if (!names) {
            return;
        }
        // contextRef is reused across it() blocks in the same integration(). Without removing stale
        // card keys, a second setupTestAsync (sibling describe / different deck) would hit the old
        // early-return and leave abbreviated refs pointing at the previous game or missing new cards.
        if (toObj.cardPropertyNames) {
            for (const oldName of toObj.cardPropertyNames) {
                if (!names.includes(oldName)) {
                    delete toObj[oldName];
                }
            }
        }
        for (const cardName of names) {
            toObj[cardName] = fromContext[cardName];
        }
        toObj.cardPropertyNames = [...names];
    }

    validateTopLevelOptions(options) {
        const allowedPropertyNames = [
            'player1',
            'player2',
            'phase',
            'phaseTransitionHandler',
            'autoSingleTarget',
            'testUndo',
            'enableConfirmationToUndo'
        ];

        // Check for unknown properties
        for (const prop of Object.keys(options)) {
            if (!allowedPropertyNames.includes(prop)) {
                throw new Error(`test setup options has an unknown property '${prop}'`);
            }
        }
    }

    validatePlayerOptions(playerOptions, playerName, startPhase) {
        // list of approved property names
        const noneSetupPhase = [
            'hand',
            'inkwell',
            'character',
            'location',
            'item',
            'shift',
            'discard',
            'deck',
            'isFirstPlayer',
            'lore',
        ];
        // list of approved property names for setup phase
        const setupPhase = [
            'deck',
            'hand',
            'isFirstPlayer'
        ];

        // Check for unknown properties
        for (const prop of Object.keys(playerOptions)) {
            if (!noneSetupPhase.includes(prop) && startPhase !== 'setup') {
                throw new Error(`${playerName} has an unknown property '${prop}'`);
            } else if (!setupPhase.includes(prop) && startPhase === 'setup') {
                throw new Error(`${playerName} has an unknown property '${prop}'`);
            }
        }
    }

    /**
     * helper for generating a list of property names and card objects to add to the test context.
     * this is so that we can access things as "this.<cardName>"
     */
    convertNonDuplicateCardNamesToProperties(players, cardNames) {
        let mapToPropertyNamesWithCards = (cardNames, player) => cardNames.map((cardName) =>
            this.internalNameToPropertyNames(cardName).map((propertyName) => {
                return {
                    propertyName: propertyName,
                    cardObj: player.findCardByName(cardName)
                };
            })
        ).flat();

        let propertyNamesWithCards = mapToPropertyNamesWithCards(cardNames[0], players[0])
            .concat(mapToPropertyNamesWithCards(cardNames[1], players[1]));

        // remove all instances of any names that are duplicated
        propertyNamesWithCards.sort((a, b) => {
            if (a.propertyName === b.propertyName) {
                return 0;
            }
            return a.propertyName > b.propertyName ? 1 : -1;
        });

        let nonDuplicateCards = [];
        for (let i = 0; i < propertyNamesWithCards.length; i++) {
            if (propertyNamesWithCards[i].propertyName === propertyNamesWithCards[i - 1]?.propertyName ||
              propertyNamesWithCards[i].propertyName === propertyNamesWithCards[i + 1]?.propertyName
            ) {
                continue;
            }
            nonDuplicateCards.push(propertyNamesWithCards[i]);
        }

        return nonDuplicateCards;
    }

    /** Converts an internalName into one or two property names, depending on whether there is a subtitle */
    internalNameToPropertyNames(internalName) {
        // Remove special characters to create clean property names
        const cleanedName = internalName.replace(/['",.\-*!@#$%^&()+=[\]{}|\\:;?<>`~]/g, '');

        const [title, subtitle] = cleanedName.split('_');

        const internalNames = subtitle ? [title, title + '-' + subtitle] : [title];

        const propertyNames = [];
        for (const internalName of internalNames) {
            const internalNameWords = internalName.split(/[-\s]+/);

            let propertyName = internalNameWords[0];
            if (propertyName[0] >= '0' && propertyName[0] <= '9') {
                propertyName = '_' + propertyName;
            }

            for (const word of internalNameWords.slice(1)) {
                const uppercasedWord = word[0].toUpperCase() + word.slice(1);
                propertyName += uppercasedWord;
            }

            propertyNames.push(propertyName);
        }

        return propertyNames;
    }
}

module.exports = GameStateBuilder;