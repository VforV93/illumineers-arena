// Round-trip integration test for Phase B PR 10: Card.ts ref + sentinel fields
// (controller, zone, movedFromZone) migrated to @stateRefRequired/@stateRef/@stateValue.

describe('Card ref + sentinel fields round-trip (Phase B PR 10)', function () {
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
            return { card: cards[0] as any, player1 };
        }

        it('controller: returns the resolved Player non-null after construction', async function () {
            const { card, player1 } = await setupRealCard();

            expect(card.controller).toBe(player1);
            const state = card.getState() as any;
            expect(state.controller).toBeTruthy();
            // State now stores the GameObjectId (uuid string) directly, not a GameObjectRef object.
            expect(state.controller).toBe(player1.uuid);
        });

        it('zone: round-trips through getState/setState (resolved instance identity preserved)', async function () {
            const { card } = await setupRealCard();

            const zoneBefore = card.zone;
            const captured = card.getState();

            card.setState(captured);

            expect(card.zone).toBe(zoneBefore);
        });

        it('movedFromZone: defaults to null and round-trips', async function () {
            const { card } = await setupRealCard();

            const state = card.getState() as any;
            expect(state.movedFromZone).toBeNull();

            const captured = card.getState();
            (card as any).state.movedFromZone = 'discard';
            const mutated = card.getState() as any;
            expect(mutated.movedFromZone).toBe('discard');

            card.setState(captured);
            const restored = card.getState() as any;
            expect(restored.movedFromZone).toBeNull();
        });
    });
});
