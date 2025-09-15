function formatBothPlayerPrompts(testContext) {
    if (!testContext) {
        throw new TestSetupError('Null context passed to format method');
    }

    var result = '';
    for (const player of [testContext.player1, testContext.player2]) {
        result += `\n******* ${player.name.toUpperCase()} PROMPT *******\n${formatPrompt(player.currentPrompt(), player.currentActionTargets)}\n`;
    }

    return result;
}

function formatPrompt(prompt, currentActionTargets) {
    if (!prompt) {
        return 'no prompt active';
    }

    return (
        prompt.menuTitle + '\n' +
        prompt.buttons.map((button) => '[ ' + button.text + (button.disabled ? ' (disabled)' : '') + ' ]').join('\n') + '\n' +
        formatSelectableCardsPromptData(prompt, currentActionTargets) + '\n' +
        formatDropdownListOptions(prompt.dropdownListOptions)
    );
}

function formatSelectableCardsPromptData(prompt, currentActionTargets) {
    if (prompt.displayCards?.length !== 0) {
        return prompt.perCardButtons?.length === 0
            ? formatSelectableDisplayCardsPromptData(prompt)
            : formatPerCardButtonDisplayCardsPromptData(prompt);
    }

    if (currentActionTargets?.length !== 0) {
        return formatCurrentActionTargets(currentActionTargets);
    }

    return '';
}

function formatSelectableDisplayCardsPromptData(prompt) {
    let result = '';
    for (const displayCard of prompt.displayCards) {
        const selectionOrderStr = displayCard.selectionOrder ? `, selectionOrder: ${displayCard.selectionOrder}` : '';
        const displayTextStr = displayCard.displayText ? `, displayText: '${displayCard.displayText}'` : '';
        result += `[${displayCard.selectionState}${selectionOrderStr}${displayTextStr}]${displayCard.internal_name}\n`;
    }
    return result;
}

function formatPerCardButtonDisplayCardsPromptData(prompt) {
    let result = '';
    for (const card of prompt.displayCards) {
        result += `${card.internal_name}: ${prompt.perCardButtons.map((button) => `[${button.text}]`).join('')}\n`;
    }
    return result;
}

function formatCurrentActionTargets(currentActionTargets) {
    return currentActionTargets.map((obj) => obj['name']).join('\n');
}

function formatDropdownListOptions(options) {
    return options.length > 10 ? options.slice(0, 10).join(', ') + ', ...' : options.join(', ');
}

/**
 *
 * @param {Game} game
 */
function refreshGameState(game) {
    game.resolveGameState(true);

    // if there is currently a prompt open, update the list of selectable cards in case it was changed
    if (game.currentOpenPrompt) {
        game.currentOpenPrompt.highlightSelectableCards();
    }
}

module.exports = {
    formatBothPlayerPrompts,
    formatPrompt,
    refreshGameState
};