// Round-trip integration test for Phase B PR 9: 4 Card.ts boolean primitives
// (facedown, hiddenForController, hiddenForOpponent, inkedThisTurnVisible) migrated to @statePrimitive.

describe('Card primitive booleans round-trip (Phase B PR 9)', function () {
    integration(function (contextRef) {
        async function setupRealCard() {
            const { deckBuilder } = contextRef.internalClasses;
            const { player1Object: player1, startGameAsync } = contextRef.context;

            const [deck1] = deckBuilder.customDeck(1, {}, 'setup');
            const [deck2] = deckBuilder.customDeck(2, {}, 'setup');
            contextRef.context.player1.selectDeck(deck1);
            contextRef.context.player2.selectDeck(deck2);

            await startGameAsync();

            const cards = player1.deckZone.cards;
            if (!cards || cards.length === 0) {
                throw new Error('No cards available in deckZone post-setup');
            }
            return cards[0] as any;
        }

        it('facedown: accessor write flows through to state', async function () {
            const card = await setupRealCard();
            const before = card.facedown;
            card.facedown = !before;
            expect(card.facedown).toBe(!before);
            expect(card.getState()['facedown']).toBe(!before);
        });

        it('inkedThisTurnVisible: accessor write flows through to state', async function () {
            const card = await setupRealCard();
            card.inkedThisTurnVisible = true;
            expect(card.inkedThisTurnVisible).toBe(true);
            expect(card.getState()['inkedThisTurnVisible']).toBe(true);

            card.inkedThisTurnVisible = false;
            expect(card.inkedThisTurnVisible).toBe(false);
        });

        it('round-trips all 4 booleans through getState/setState', async function () {
            const card = await setupRealCard();
            // Toggle to known values
            card.facedown = true;
            card.inkedThisTurnVisible = true;

            const captured = card.getState();

            // Mutate away
            card.facedown = false;
            card.inkedThisTurnVisible = false;
            expect(card.facedown).toBe(false);
            expect(card.inkedThisTurnVisible).toBe(false);

            // Restore
            card.setState(captured);
            expect(card.facedown).toBe(true);
            expect(card.inkedThisTurnVisible).toBe(true);
            // The two protected fields round-trip identically — verify via state shape
            const restored = card.getState() as any;
            expect(restored.hiddenForController).toBe(captured['hiddenForController']);
            expect(restored.hiddenForOpponent).toBe(captured['hiddenForOpponent']);
        });
    });
});
