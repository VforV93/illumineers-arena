/* global beforeEach, jasmine */
const Util = require('./Util.js');
const { Card } = require('../../server/game/core/card/Card.js');
const { stringArraysEqual } = require('../../server/Util.js');

var customMatchers = {
    toHavePrompt: function () {
        return {
            compare: function (actual, expected) {
                var result = {};
                result.pass = actual.hasPrompt(expected);

                if (result.pass) {
                    result.message = `Expected ${actual.name} not to have prompt '${expected}' but it did.`;
                } else {
                    result.message = `Expected ${actual.name} to have prompt '${expected}' but the prompt is:\n${Util.formatPrompt(actual.currentPrompt(), actual.currentActionTargets)}`;
                }

                return result;
            }
        };
    },
    toHaveEnabledPromptButton: function (util, customEqualityMatchers) {
        return {
            compare: function (actual, expected) {
                var buttons = actual.currentPrompt().buttons;
                var result = {};

                result.pass = buttons.some(
                    (button) => !button.disabled && util.equals(button.text, expected, customEqualityMatchers)
                );

                if (result.pass) {
                    result.message = `Expected ${actual.name} not to have enabled prompt button '${expected}' but it did.`;
                } else {
                    result.message = `Expected ${actual.name} to have enabled prompt button '${expected}' `;

                    if (buttons.length > 0) {
                        var buttonText = buttons.map(
                            (button) => '[' + button.text + (button.disabled ? ' (disabled) ' : '') + ']'
                        ).join('\n');
                        result.message += `but it had buttons:\n${buttonText}`;
                    } else {
                        result.message += 'but it had no buttons';
                    }
                }

                result.message += `\n\n${generatePromptHelpMessage(actual.testContext)}`;

                return result;
            }
        };
    },
    toHaveEnabledPromptButtons: function (util, customEqualityMatchers) {
        return {
            compare: function (actual, expecteds) {
                if (!Array.isArray(expecteds)) {
                    expecteds = [expecteds];
                }

                var buttons = actual.currentPrompt().buttons;
                var result = { pass: true };

                for (let expected of expecteds) {
                    const buttonFound = buttons.some(
                        (button) => !button.disabled && util.equals(button.text, expected, customEqualityMatchers)
                    );

                    if (!buttonFound) {
                        result.pass = false;
                        result.message = `Expected ${actual.name} to have enabled prompt button '${expected}' `;

                        if (buttons.length > 0) {
                            var buttonText = buttons.map(
                                (button) => '[' + button.text + (button.disabled ? ' (disabled)' : '') + ']'
                            ).join('\n');
                            result.message += `but it had buttons:\n${buttonText}`;
                        } else {
                            result.message += 'but it had no buttons';
                        }
                        break;
                    }
                }

                if (result.pass) {
                    result.message = `Expected ${actual.name} not to have all enabled prompt buttons ${JSON.stringify(expecteds)} but it did.`;
                }

                result.message += `\n\n${generatePromptHelpMessage(actual.testContext)}`;

                return result;
            }
        };
    },
    toBeAbleToSelect: function () {
        return {
            compare: function (player, card) {
                if (typeof card === 'string') {
                    card = player.findCardByName(card);
                } else {
                    Util.checkNullCard(card);
                }
                let result = {};

                result.pass = player.currentActionTargets.includes(card);

                if (result.pass) {
                    result.message = `Expected ${card.name} not to be selectable by ${player.name} but it was.`;
                } else {
                    result.message = `Expected ${card.name} to be selectable by ${player.name} but it wasn't.`;
                }

                result.message += `\n\n${generatePromptHelpMessage(player.testContext)}`;

                return result;
            }
        };
    },
    toBeAbleToSelectAllOf: function () {
        return {
            compare: function (player, cards) {
                Util.checkNullCard(cards);
                if (!Array.isArray(cards)) {
                    cards = [cards];
                }

                let cardsPopulated = [];
                for (let card of cards) {
                    if (typeof card === 'string') {
                        cardsPopulated.push(player.findCardByName(card));
                    } else {
                        cardsPopulated.push(card);
                    }
                }

                let result = {};

                let selectable = cardsPopulated.filter((x) => player.currentActionTargets.includes(x));
                let unselectable = cardsPopulated.filter((x) => !player.currentActionTargets.includes(x));

                result.pass = unselectable.length === 0;

                if (result.pass) {
                    if (selectable.length === 1) {
                        result.message = `Expected ${selectable[0].name} not to be selectable by ${player.name} but it was.`;
                    } else {
                        result.message = `Expected at least 1 of the following cards not to be selectable by ${player.name} but they all were: ${Util.cardNamesToString(selectable)}`;
                    }
                } else {
                    if (unselectable.length === 1) {
                        result.message = `Expected ${unselectable[0].name} to be selectable by ${player.name} but it wasn't.`;
                    } else {
                        result.message = `Expected the following cards to be selectable by ${player.name} but they were not: ${Util.cardNamesToString(unselectable)}`;
                    }
                }

                result.message += `\n\n${generatePromptHelpMessage(player.testContext)}`;

                return result;
            }
        };
    },
    toBeAbleToSelectNoneOf: function () {
        return {
            compare: function (player, cards) {
                Util.checkNullCard(cards);
                if (!Array.isArray(cards)) {
                    cards = [cards];
                }

                let cardsPopulated = [];
                for (let card of cards) {
                    if (typeof card === 'string') {
                        cardsPopulated.push(player.findCardByName(card));
                    } else {
                        cardsPopulated.push(card);
                    }
                }

                let result = {};

                let selectable = cardsPopulated.filter((x) => player.currentActionTargets.includes(x));
                let unselectable = cardsPopulated.filter((x) => !player.currentActionTargets.includes(x));

                result.pass = selectable.length === 0;

                if (result.pass) {
                    if (unselectable.length === 1) {
                        result.message = `Expected ${unselectable[0].name} to be selectable by ${player.name} but it wasn't.`;
                    } else {
                        result.message = `Expected at least 1 of the following cards to be selectable by ${player.name} but they all were not: ${Util.cardNamesToString(unselectable)}`;
                    }
                } else {
                    if (selectable.length === 1) {
                        result.message = `Expected ${selectable[0].name} not to be selectable by ${player.name} but it was.`;
                    } else {
                        result.message = `Expected the following cards to not be selectable by ${player.name} but they were: ${Util.cardNamesToString(selectable)}`;
                    }
                }

                result.message += `\n\n${generatePromptHelpMessage(player.testContext)}`;

                return result;
            }
        };
    },
    toBeAbleToSelectExactly: function () {
        return {
            compare: function (player, cards) {
                Util.checkNullCard(cards);
                if (!Array.isArray(cards)) {
                    cards = [cards];
                }

                let cardsPopulated = [];
                for (let card of cards) {
                    if (typeof card === 'string') {
                        cardsPopulated.push(player.findCardByName(card));
                    } else {
                        cardsPopulated.push(card);
                    }
                }

                let result = {};

                let expectedSelectable = cardsPopulated.filter((x) => player.currentActionTargets.includes(x));
                let unexpectedUnselectable = cardsPopulated.filter((x) => !player.currentActionTargets.includes(x));
                let unexpectedSelectable = player.currentActionTargets.filter((x) => !cardsPopulated.includes(x));

                result.pass = unexpectedUnselectable.length === 0 && unexpectedSelectable.length === 0;

                if (result.pass) {
                    result.message = `Expected ${player.name} not to be able to select exactly these cards but they can: ${Util.cardNamesToString(expectedSelectable)}`;
                } else {
                    let message = '';

                    if (unexpectedUnselectable.length > 0) {
                        message = `Expected the following cards to be selectable by ${player.name} but they were not: ${Util.cardNamesToString(unexpectedUnselectable)}`;
                    }
                    if (unexpectedSelectable.length > 0) {
                        if (message.length > 0) {
                            message += '\n';
                        }
                        message += `Expected the following cards not to be selectable by ${player.name} but they were: ${Util.cardNamesToString(unexpectedSelectable)}`;
                    }
                    result.message = message;
                }

                result.message += `\n\n${generatePromptHelpMessage(player.testContext)}`;

                return result;
            }
        };
    },
    toBeActivePlayer: function () {
        return {
            compare: function (player) {
                let result = {};

                // use player.player here because the received parameter is a PlayerInteractionWrapper
                result.pass = player.game.getActivePlayer() === player.player;

                if (result.pass) {
                    result.message = `Expected ${player.name} not to be the active player but they were.`;
                } else {
                    result.message = `Expected ${player.name} to be the active player but they were not.`;
                }

                result.message += `\n\n${generatePromptHelpMessage(player.testContext)}`;

                return result;
            }
        };
    },
    toHaveExactDisplayPromptCards: function() {
        return {
            compare: function (player, expectedCardsInPromptRaw) {
                return processExpectedCardsInDisplayPrompt(player, expectedCardsInPromptRaw);
            }
        };
    },
    toBeInBottomOfDeck: function () {
        return {
            compare: function (card, player, numCards) {
                Util.checkNullCard(card);
                var result = {};
                const deck = player.deck;
                const L = deck.length;
                result.pass = L >= numCards;
                if (result.pass) {
                    result.pass = card.zoneName === 'deck';
                    if (!result.pass) {
                        result.message = `Expected ${card.title} to be in the deck.`;
                    } else {
                        var onBottom = false;
                        for (let i = 1; i <= numCards; i++) {
                            if (deck[L - i] === card) {
                                onBottom = true;
                                break;
                            }
                        }
                        result.pass = onBottom;
                        if (!onBottom) {
                            result.message = `Expected ${card.title} to be on the bottom of the deck.`;
                        }
                    }
                } else {
                    result.message = 'Deck is smaller than parameter numCards';
                }
                return result;
            }
        };
    },
    toAllBeInBottomOfDeck: function () {
        return {
            compare: function (cards, player, numCards) {
                Util.checkNullCard(cards);
                var result = {};
                const deck = player.deck;
                const L = deck.length;
                result.pass = L >= numCards;
                if (result.pass) {
                    var notInDeck = [];
                    var notOnBottom = [];
                    for (let card of cards) {
                        thisCardPass = card.zoneName === 'deck';
                        if (!thisCardPass) {
                            result.pass = thisCardPass;
                            notInDeck.push(card.title);
                        } else {
                            var onBottom = false;
                            for (let i = 1; i <= numCards; i++) {
                                if (deck[L - i] === card) {
                                    onBottom = true;
                                    break;
                                }
                            }
                            thisCardPass = onBottom;
                            if (!onBottom) {
                                result.pass = onBottom;
                                notOnBottom.push(card.title);
                            }
                        }
                    }

                    if (!result.pass) {
                        result.message = '';
                        if (notInDeck.length > 0) {
                            result.message += `Expected ${notInDeck.join(', ')} to be in the deck.`;
                        }
                        if (notOnBottom.length > 0) {
                            result.message += ` Expected ${notOnBottom.join(', ')} to be on the bottom of the deck`;
                        }
                    }
                } else {
                    result.message = 'Deck is smaller than parameter numCards';
                }
                return result;
            }
        };
    },
    toBeInZone: function () {
        return {
            compare: function (card, zone, player = null) {
                if (typeof card === 'string') {
                    throw new TestSetupError('This expectation requires a card object, not a name');
                }
                if (zone === 'capture') {
                    throw new TestSetupError('Do not use toBeInZone to check for capture zone, use to toBeCapturedBy instead');
                }
                let result = {};

                if (!checkConsistentZoneState(card, result)) {
                    return result;
                }

                const zoneOwningPlayer = player || card.controller;
                result.pass = zoneOwningPlayer.getCardsInZone(zone).includes(card);

                if (result.pass) {
                    result.message = `Expected ${card.internalName} not to be in zone '${zone}' but it is`;
                } else {
                    result.message = `Expected ${card.internalName} to be in zone '${zone}' but it is in zone '${card.zoneName}'`;
                }

                return result;
            }
        };
    },
    // TODO: could add a field to expect enabled or disabled per button
    toHaveExactPromptButtons: function () {
        return {
            compare: function (player, buttons) {
                let result = {};

                if (!Array.isArray(buttons)) {
                    throw new TestSetupError(`Parameter 'buttons' is not an array: ${buttons}`);
                }

                const actualButtons = player.currentPrompt().buttons.map((button) => button.text);

                const expectedButtons = [...buttons];

                result.pass = stringArraysEqual(actualButtons, expectedButtons);

                if (result.pass) {
                    result.message = `Expected ${player.name} not to have this exact set of buttons but it does: ${expectedButtons.join(', ')}`;
                } else {
                    result.message = `Expected ${player.name} to have this exact set of buttons: '${expectedButtons.join(', ')}'`;
                }

                result.message += `\n\n${generatePromptHelpMessage(player.testContext)}`;

                return result;
            }
        };
    },

    toHaveExactDropdownListOptions: function () {
        return {
            compare: function (player, expectedOptions) {
                let result = {};

                if (!Array.isArray(expectedOptions)) {
                    throw new TestSetupError(`Parameter 'options' is not an array: ${expectedOptions}`);
                }

                const actualOptions = player.currentPrompt().dropdownListOptions;

                result.pass = stringArraysEqual(actualOptions, expectedOptions);

                if (result.pass) {
                    result.message = `Expected ${player.name} not to have this exact list of options but it does: '${Util.formatDropdownListOptions(expectedOptions)}'`;
                } else {
                    result.message = `Expected ${player.name} to have this exact list of options: '${Util.formatDropdownListOptions(expectedOptions)}'`;
                }

                result.message += `\n\n${generatePromptHelpMessage(player.testContext)}`;

                return result;
            }
        };
    },
};

function generatePromptHelpMessage(testContext) {
    return `Current prompts for players:\n${Util.formatBothPlayerPrompts(testContext)}`;
}

function checkConsistentZoneState(card, result) {
    if (!card.controller.getCardsInZone(card.zoneName).includes(card)) {
        result.pass = false;
        result.message = `Card ${card.internalName} has inconsistent zone state, card.zoneName is '${card.zoneName}' but it is not in the corresponding pile for ${card.controller.name}'`;
        return false;
    }

    return true;
}

function processExpectedCardsInDisplayPrompt(player, expectedCardsInPromptObject) {
    let result = {};

    if (Array.isArray(expectedCardsInPromptObject)) {
        throw new TestSetupError('Incorrectly formatted display cards expectation object');
    }

    // build selection ordering for expected selected cards (if any)
    let expectedSelectionOrderByUuid = null;
    if (expectedCardsInPromptObject.usesSelectionOrder) {
        if (!expectedCardsInPromptObject.selected) {
            throw new TestSetupError('\'usesSelectionOrder\' is set to true in the expectation but \'selected\' is not defined');
        }

        expectedSelectionOrderByUuid = new Map();
        for (let i = 0; i < expectedCardsInPromptObject.selected.length; i++) {
            const selectedCard = expectedCardsInPromptObject.selected[i];
            expectedSelectionOrderByUuid.set(selectedCard.uuid, i + 1);
        }
    }

    const expectedDisplayTextByUuid = new Map();
    const expectedSelectionStateByUuid = new Map();
    const expectedCardsInPrompt = [];

    for (const [selectionState, cards] of Object.entries(expectedCardsInPromptObject).filter(([key]) => key !== 'usesSelectionOrder')) {
        Util.checkNullCard(cards, `Card list for '${selectionState}' contains one more null elements`);

        for (const card of cards) {
            let concreteCard = card;

            if (selectionState === 'viewOnly' || selectionState === 'selectable') {
                if (!(card instanceof Card)) {
                    concreteCard = card.card;
                    expectedDisplayTextByUuid.set(concreteCard.uuid, card.displayText);
                }
            }

            expectedCardsInPrompt.push(concreteCard);
            expectedSelectionStateByUuid.set(concreteCard.uuid, selectionState);
        }
    }

    const actualCardsInPrompt = player.currentPrompt().displayCards;

    // check selection ordering for actual card prompt
    let actualUsesSelectionOrder = false;
    for (const card of actualCardsInPrompt) {
        if (card.selectionOrder != null) {
            actualUsesSelectionOrder = true;
            if (card.selectionState !== 'selected') {
                throw new TestSetupError(`Card ${card.internalName} has a selectionOrder of ${card.selectionOrder} but is in selection state ${card.selectionState}`);
            }
        }
    }

    const actualCardsUuids = new Set(actualCardsInPrompt.map((displayEntry) => displayEntry.cardUuid));
    const expectedCardsUuids = new Set(expectedCardsInPrompt.map((card) => card.uuid));

    let expectedAndFound = actualCardsInPrompt.filter((displayEntry) => expectedCardsUuids.has(displayEntry.cardUuid));
    let foundAndNotExpected = actualCardsInPrompt.filter((displayEntry) => !expectedCardsUuids.has(displayEntry.cardUuid));
    let expectedAndNotFound = expectedCardsInPrompt.filter((card) => !actualCardsUuids.has(card.uuid));

    let message = '';
    result.pass = foundAndNotExpected.length === 0 && expectedAndNotFound.length === 0;

    // check that selection orders match, if provided (but don't bother if the selection state is already known to be wrong)
    const incorrectSelectionOrderCards = [];
    if (result.pass) {
        if ((expectedSelectionOrderByUuid != null) !== actualUsesSelectionOrder) {
            result.pass = false;
            message += `Expected ${player.name}${expectedSelectionOrderByUuid ? '' : ' not'} to have selection ordering for its prompt but it did${actualUsesSelectionOrder ? '' : ' not'}\n`;
        } else if (actualUsesSelectionOrder) {
            for (const foundCard of expectedAndFound.filter((displayEntry) => displayEntry.selectionState === 'selected')) {
                const expectedOrder = expectedSelectionOrderByUuid.get(foundCard.cardUuid);
                if (expectedOrder !== foundCard.selectionOrder) {
                    incorrectSelectionOrderCards.push({ internalName: foundCard.internalName, expectedOrder, actualOrder: foundCard.selectionOrder });
                }
            }
        }
    }

    // collect any cards with incorrect selection state for printing error messages
    const incorrectSelectionStateCards = [];
    for (const foundCard of expectedAndFound) {
        const expectedState = expectedSelectionStateByUuid.get(foundCard.cardUuid);
        if (expectedState !== foundCard.selectionState) {
            incorrectSelectionStateCards.push({ internalName: foundCard.internalName, expectedState, actualState: foundCard.selectionState });
        }
    }

    // collect any cards with incorrect displaytext for printing error messages
    const incorrectDisplayTextCards = [];
    for (const foundCard of expectedAndFound) {
        const expectedDisplayText = expectedDisplayTextByUuid.get(foundCard.cardUuid);
        if (expectedDisplayText !== foundCard.displayText) {
            incorrectDisplayTextCards.push({ internalName: foundCard.internalName, expectedDisplayText, actualDisplayText: foundCard.displayText });
        }
    }

    if (incorrectDisplayTextCards.length > 0) {
        result.pass = false;
        message += `Found cards with incorrect display text in prompt for ${player.name}:\n`;
        message += incorrectDisplayTextCards.map((card) => `\t${card.internalName} - expected: [viewOnly, text: ${card.displayText}], actual: [viewOnly, text: ${card.actualDisplayText}]`).join('\n');
        message += '\n';
    }

    // generate error messages for any cards with incorrect selection state
    if (incorrectSelectionStateCards.length > 0 || incorrectSelectionOrderCards.length > 0) {
        result.pass = false;
        message += `Found cards with incorrect selection state in prompt for ${player.name}:\n`;

        if (incorrectSelectionStateCards.length > 0) {
            message += incorrectSelectionStateCards.map((card) => `\t${card.internalName} - expected: [${card.expectedState}], actual: [${card.actualState}]`).join('\n');
            message += '\n';
        }

        if (incorrectSelectionOrderCards.length > 0) {
            message += incorrectSelectionOrderCards.map((card) => `\t${card.internalName} - expected: [selected, selectionOrder: ${card.expectedOrder}], actual: [selected, selectionOrder: ${card.actualOrder}]`).join('\n');
            message += '\n';
        }
    }

    if (result.pass) {
        message += `Expected ${player.name} not to have exactly these cards in the card display prompt but they did: ${Util.cardNamesToString(expectedAndFound)}`;
    } else {
        if (expectedAndNotFound.length > 0) {
            message += `Expected the following cards to be in the card display prompt for ${player.name} but they were not: ${Util.cardNamesToString(expectedAndNotFound)}`;
        }
        if (foundAndNotExpected.length > 0) {
            if (message.length > 0) {
                message += '\n';
            }
            message += `Expected the following cards not to be in the card display prompt for ${player.name} but they were: ${Util.cardNamesToString(foundAndNotExpected)}`;
        }
    }

    message += `\n\n${generatePromptHelpMessage(player.testContext)}`;
    result.message = message;

    return result;
}

beforeEach(function () {
    jasmine.addMatchers(customMatchers);
});