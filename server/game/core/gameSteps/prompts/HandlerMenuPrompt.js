const { AbilityContext } = require('../../ability/AbilityContext.js');
const { OngoingEffectSource } = require('../../ongoingEffect/OngoingEffectSource.js');
const { UiPrompt } = require('./UiPrompt.js');
const { logger } = require('../../../../logger');

/**
 * General purpose menu prompt. Takes a choices object with menu options and
 * a handler for each. Handlers should return nothing or true in order to complete the prompt.
 *
 * The properties option object may contain the following:
 * choices            - an array of titles for menu buttons
 * handlers           - an array of handlers corresponding to the menu buttons
 * activePromptTitle  - the title that should be used in the prompt for the
 *                      choosing player.
 * waitingPromptTitle - the title to display for opponents.
 * source             - what is at the origin of the user prompt, usually a card;
 *                      used to provide a default waitingPromptTitle, if missing
 * cards              - a list of cards to display as buttons with mouseover support
 * cardCondition      - disables the prompt buttons for any cards which return false
 * cardHandler        - handler which is called when a card button is clicked
 */
class HandlerMenuPrompt extends UiPrompt {
    constructor(game, player, properties) {
        super(game);
        this.player = player;
        if (typeof properties.source === 'string') {
            properties.source = new OngoingEffectSource(game, properties.source);
        } else if (properties.context && properties.context.source) {
            properties.source = properties.context.source;
        }
        if (properties.source?.titleAndSubtitle && !properties.waitingPromptTitle) {
            properties.waitingPromptTitle = 'Waiting for opponent to use ' + properties.source.titleAndSubtitle;
        } else if (!properties.source) {
            properties.source = new OngoingEffectSource(game);
        }
        this.properties = properties;
        this.cardCondition = properties.cardCondition || (() => true);
        this.context = properties.context || new AbilityContext({ game: game, player: player, source: properties.source });
        this._timerDurationSeconds = properties.timerDurationSeconds;
    }

    /** @override */
    getTimerDurationSeconds() {
        return this._timerDurationSeconds;
    }

    /** @override */
    activeCondition(player) {
        return player === this.player;
    }

    /** @override */
    activePromptInternal() {
        let buttons = [];
        if (this.properties.cards) {
            let cardQuantities = {};
            this.properties.cards.forEach((card) => {
                if (cardQuantities[card.id]) {
                    cardQuantities[card.id] += 1;
                } else {
                    cardQuantities[card.id] = 1;
                }
            });
            let cards = this.getUniqueCardsById(this.properties.cards);
            buttons = cards.map((card) => {
                let text = card.name;
                if (cardQuantities[card.id] > 1) {
                    text = text + ' (' + cardQuantities[card.id].toString() + ')';
                }
                return { text: text, arg: card.id, card: card, disabled: !this.cardCondition(card, this.context) };
            });
        }
        buttons = buttons.concat(this.properties.choices.map((choice, index) => {
            // Gracefully handle if gameObjects is missing or not an array
            const gameObjects = Array.isArray(this.properties.gameObjects) ? this.properties.gameObjects : [];
            return { text: choice, gameObject: gameObjects[index], arg: index };
        }));

        if (this.game.manualMode && (!this.properties.choices || this.properties.choices.every((choice) => choice !== 'Cancel'))) {
            buttons = buttons.concat({ text: 'Cancel Prompt', arg: 'cancel' });
        }
        return {
            menuTitle: this.properties.activePromptTitle || 'Select one',
            hideMenuTitle: this.properties.hideMenuTitle ?? false,
            buttons: buttons,
            controls: this.getAdditionalPromptControls(),
            ...(this.properties.gameObject && { gameObject: this.properties.gameObject }),
            promptTitle: this.properties.source.name,
            promptUuid: this.uuid,
            promptType: this.properties.promptType
        };
    }

    getUniqueCardsById(cards) {
        const filteredCards = [];
        const seenIds = new Set();

        for (let card of cards) {
            if (seenIds.has(card.id)) {
                continue;
            }

            filteredCards.push(card);

            seenIds.add(card.id);
        }

        return filteredCards;
    }

    getAdditionalPromptControls() {
        if (this.properties.controls && this.properties.controls.type === 'targeting') {
            return [{
                type: 'targeting',
                source: this.properties.source.getShortSummary(),
                targets: this.properties.controls.targets.map((target) => target.getShortSummaryForControls(this.player))
            }];
        }
        if (this.context.source.type === '') {
            return [];
        }
        let targets = this.context.targets ? Object.values(this.context.targets) : [];
        targets = targets.reduce((array, target) => array.concat(target), []);
        if (this.properties.target) {
            targets = Array.isArray(this.properties.target) ? this.properties.target : [this.properties.target];
        }
        if (targets.length === 0 && this.context.event && this.context.event.card) {
            targets = [this.context.event.card];
        }
        return [{
            type: 'targeting',
            source: this.context.source.getShortSummary(),
            targets: targets.map((target) => target.getShortSummaryForControls(this.player))
        }];
    }

    /** @override */
    waitingPrompt() {
        return { menuTitle: this.properties.waitingPromptTitle || 'Waiting for opponent' };
    }

    /**
     * Handle card clicks - either when the client sends cardClicked for a prompt card button
     * (instead of menuCommand), or when the user clicks a card in the game area. Return false
     * to silently ignore unsupported clicks instead of throwing (avoids crashes from race
     * conditions, double-clicks, or network latency in online games).
     */
    /** @override */
    onCardClicked(player, card) {
        logger.warn('HandlerMenuPrompt: unexpected onCardClicked received (should use menuCommand)', {
            playerName: player.name,
            cardInternalName: card.internalName,
            hasCards: !!this.properties.cards,
            hasCardHandler: !!this.properties.cardHandler
        });
        if (player !== this.player) {
            return false;
        }
        if (this.properties.cards && this.properties.cardHandler) {
            const cardInList = this.properties.cards.find((c) => c.uuid === card.uuid);
            if (cardInList && this.cardCondition(cardInList, this.context)) {
                this.properties.cardHandler(cardInList);
                this.complete();
                return true;
            }
        }
        return false;
    }

    /** @override */
    menuCommand(player, arg) {
        if (typeof arg === 'string') {
            // The 'cancel' button is only offered in manual mode (see activePrompt).
            if (arg === 'cancel' && this.game.manualMode) {
                this.complete();
                return true;
            }
            let card = this.properties.cards.find((card) => card.id === arg);
            if (card && this.properties.cardHandler) {
                this.properties.cardHandler(card);
                this.complete();
                return true;
            }
            return false;
        }

        // arg comes from the client: only accept an index of an actual handler, never a key that
        // resolves through the array prototype (e.g. 'pop', 'constructor').
        if (!Number.isInteger(arg) || arg < 0 || arg >= this.properties.handlers.length) {
            return false;
        }

        if (this.properties.handlers[arg]() === false) {
            return false;
        }
        this.complete();
        return true;
    }
}

module.exports = HandlerMenuPrompt;
