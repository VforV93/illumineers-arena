const path = require('path');

const buildServerRoot = path.join(process.cwd(), 'build/server');
const { setCodeToString } = require(path.join(buildServerRoot, 'Util.js'));
const Contract = require(path.join(buildServerRoot, 'game/core/utils/Contract.js'));
const { Deck } = require(path.join(buildServerRoot, 'utils/deck/Deck.js'));

const playerCardProperties = ['hand', 'inkwell', 'character', 'location', 'item', 'shift', 'discard', 'deck', 'cardsUnder'];
const deckFillerCard = 'mickey mouse_brave little tailor';
const defaultInkwellCount = 20;
const defaultDeckSize = 8;
const TestSetupError = require('./TestSetupError.js');

class DeckBuilder {
    /** @param {import('../../server/utils/cardData/UnitTestCardDataGetter.js').UnitTestCardDataGetter} cardDataGetter */
    constructor(cardDataGetter) {
        /** @type {Map<string, import('../../server/utils/cardData/CardDataInterfaces.js').ICardDataJson>} */
        this.cards = new Map();

        /** @type {Map<string, string>} */
        this.internalNameToSetCode = new Map();
        this.cardDataGetter = cardDataGetter;

        for (const cardId of cardDataGetter.cardIds) {
            const card = cardDataGetter.getCardSync(cardId);
            Contract.assertHasProperty(card, 'internal_name', 'Invalid card data from card data getter');

            this.cards.set(card.internalName, card);
            this.internalNameToSetCode.set(card.internal_name, setCodeToString(card.set_id));
        }
    }

    customDeck(playerNumber, playerCards = {}, phase) {
        let deckCards = [];
        let inPlayCards = [];

        const namedCards = this.getAllNamedCards(playerCards);
        let inkwell = [];


        // if user didn't provide explicit inkwell cards, create default ones to be added to deck
        // if the phase is setup the playerCards.inkwell becomes []
        if (phase !== 'setup') {
            inkwell = this.padCardListIfNeeded(playerCards.inkwell, defaultInkwellCount);
        } else {
            inkwell = [];
        }
        playerCards.deck = this.padCardListIfNeeded(playerCards.deck, defaultDeckSize);

        deckCards.push(...this.getCardsForInkwell(inkwell));
        deckCards.push(...playerCards.deck);

        /**
         * Create the deck from cards in test - deck consists of cards in decks,
         * hand and discard
         */
        if (playerCards.discard) {
            deckCards.push(...playerCards.discard);
        }
        if (playerCards.hand) {
            deckCards.push(...playerCards.hand);
        }

        inPlayCards = inPlayCards.concat(this.getInPlayCardsForPlayZone(playerCards.character));
        inPlayCards = inPlayCards.concat(this.getInPlayCardsForPlayZone(playerCards.location));
        inPlayCards = inPlayCards.concat(this.getInPlayCardsForPlayZone(playerCards.item));

        // Collect all the cards together
        deckCards = deckCards.concat(inPlayCards);

        return [this.buildDeck(deckCards), namedCards, inkwell, playerCards.deck];
    }

    getAllNamedCards(playerObject) {
        let namedCards = [];
        for (const key of playerCardProperties) {
            var value = playerObject[key];
            if (value === undefined) {
                continue;
            }

            namedCards = namedCards.concat(this.getNamedCardsInPlayerEntry(value));
        }
        return namedCards;
    }

    getNamedCardsInPlayerEntry(playerEntry) {
        let namedCards = [];
        if (typeof playerEntry === 'number' || this.isInkwellStateObject(playerEntry)) {
            return [];
        }
        if (playerEntry === null) {
            throw new TestSetupError(`Null test card specifier format: '${playerEntry}'`);
        }

        if (typeof playerEntry === 'string') {
            namedCards = namedCards.concat(playerEntry);
        } else if (Array.isArray(playerEntry)) {
            playerEntry.forEach((card) => namedCards = namedCards.concat(this.getNamedCardsInPlayerEntry(card)));
        } else if ('card' in playerEntry) {
            namedCards.push(playerEntry.card);
            if (playerEntry.hasOwnProperty('shift')) {
                namedCards = namedCards.concat(this.getShiftFromCard(playerEntry));
            }
            if (playerEntry.hasOwnProperty('characterIn')) {
                namedCards = namedCards.concat(this.getCharacterInFromCard(playerEntry));
            }
            if (playerEntry.hasOwnProperty('cardsUnder')) {
                namedCards = namedCards.concat(this.getNamedCardsInPlayerEntry(playerEntry.cardsUnder));
            }
        } else {
            throw new TestSetupError(`Unknown test card specifier format: '${playerEntry}'`);
        }
        return namedCards;
    }

    getShiftFromCard(playerEntry) {
        if (playerEntry && typeof playerEntry !== 'string' && 'shift' in playerEntry) {
            return this.getNamedCardsInPlayerEntry(playerEntry.shift);
        }

        return [];
    }

    getCharacterInFromCard(playerEntry) {
        if (playerEntry && typeof playerEntry !== 'string' && 'characterIn' in playerEntry) {
            return this.getNamedCardsInPlayerEntry(playerEntry.characterIn);
        }

        return [];
    }

    isInkwellStateObject(inkwellState) {
        if (typeof inkwellState === 'object' && inkwellState !== null) {
            const validKeys = ['readyCount', 'exertedCount'];
            const inkwellStateKeys = Object.keys(inkwellState);
            if (inkwellStateKeys.length !== validKeys.length) {
                return false;
            }
            return inkwellStateKeys.every((key) => validKeys.includes(key));
        }

        return false;
    }

    padCardListIfNeeded(cardList, defaultCount) {
        if (cardList == null) {
            return Array(defaultCount).fill(deckFillerCard);
        }
        if (typeof cardList === 'number') {
            return Array(cardList).fill(deckFillerCard);
        }
        if (this.isInkwellStateObject(cardList)) {
            const readyInks = Array(cardList.readyCount).fill(deckFillerCard);
            const exertedInks = Array(cardList.exertedCount).fill({
                card: deckFillerCard,
                exerted: true
            });
            return readyInks.concat(exertedInks);
        }
        return cardList;
    }

    getCardsForInkwell(inks) {
        let inkCards = [];
        for (const card of inks) {
            if (typeof card === 'string') {
                inkCards.push(card);
            } else {
                inkCards.push(card.card);
            }
        }

        return inkCards;
    }

    getInPlayCardsForPlayZone(arenaList) {
        if (!arenaList) {
            return [];
        }

        let inPlayCards = [];
        for (const card of arenaList) {
            if (typeof card === 'string') {
                inPlayCards.push(card);
            } else {
                inPlayCards.push(card.card);

                // Add any upgrades  How to take care of shifts?
                if (card.shift) {
                    inPlayCards.push(...this.getInPlayCardsForPlayZone(card.shift));
                }
                if (card.characterIn) {
                    inPlayCards.push(...this.getInPlayCardsForPlayZone(card.characterIn));
                }
                if (card.cardsUnder) {
                    for (const underCard of card.cardsUnder) {
                        inPlayCards.push(typeof underCard === 'string' ? underCard : underCard.card);
                    }
                }
            }
        }

        return inPlayCards;
    }

    /** @returns {import('../../server/utils/deck/Deck').Deck} */
    buildDeck(deckCards) {
        const safeGetSetCode = (card) => {
            const internalName = typeof card === 'string' ? card : card.card;
            var setCode = this.internalNameToSetCode.get(internalName);
            Contract.assertNotNullLike(setCode, `Unknown card name: ${internalName}`);
            return setCode;
        };

        /** @type {import('../../server/utils/deck/DeckInterfaces.js').IDecklistInternal} */
        const decklist = {
            deck: []
        };

        /** @type {Record<string, number>} */
        const deckCardCounts = {};
        for (const deckCardName of deckCards) {
            var setCode = safeGetSetCode(deckCardName);

            if (deckCardCounts[setCode]) {
                deckCardCounts[setCode]++;
            } else {
                deckCardCounts[setCode] = 1;
            }
        }

        for (const [id, count] of Object.entries(deckCardCounts)) {
            decklist.deck.push({ id, count });
        }

        return new Deck(decklist, this.cardDataGetter);
    }
}

module.exports = DeckBuilder;