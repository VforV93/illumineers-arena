// Round-trip integration test for Phase B PR 19: DeckZone state migration.

describe('DeckZone state round-trip (Phase B PR 19)', function () {
    integration(function (contextRef) {
        beforeEach(function () {
            return contextRef.setupTestAsync({
                phase: 'action',
                player1: {
                    deck: ['elsa_snow queen', 'doc_bold knight', 'basil_practiced detective']
                },
                player2: {}
            });
        });

        it('state stores deckRefs and searchingCardsRefs (not deck/searchingCards)', function () {
            const { context } = contextRef;
            const deckZone = (context.player1Object as any).deckZone;

            const state = deckZone.getState() as any;
            expect(Array.isArray(state.deckRefs)).toBe(true);
            expect(state.deckRefs.length).toBeGreaterThanOrEqual(3);
            expect(Array.isArray(state.searchingCardsRefs)).toBe(true);
            // Old field names should not exist on state.
            expect(state.deck).toBeUndefined();
            expect(state.searchingCards).toBeUndefined();
        });

        it('public deck getter resolves refs to IPlayableCards', function () {
            const { context } = contextRef;
            const deckZone = (context.player1Object as any).deckZone;

            expect(deckZone.deck.length).toBeGreaterThanOrEqual(3);
            for (const card of deckZone.deck) {
                expect(typeof card.uuid).toBe('string');
                expect(typeof card.internalName).toBe('string');
            }
        });

        it('round-trips through getState/setState', function () {
            const { context } = contextRef;
            const deckZone = (context.player1Object as any).deckZone;

            const captured = deckZone.getState();
            const deckBefore = deckZone.deck.length;

            (deckZone as any).state.deckRefs = [];
            expect(deckZone.deck.length).toBe(0);

            deckZone.setState(captured);
            expect(deckZone.deck.length).toBe(deckBefore);
        });
    });
});
