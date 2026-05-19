// Round-trip integration test for Phase B PR 18: SimpleZone.cards migrated to @stateValue.

describe('SimpleZone.cards round-trip (Phase B PR 18)', function () {
    integration(function (contextRef) {
        beforeEach(function () {
            return contextRef.setupTestAsync({
                phase: 'action',
                player1: {
                    hand: ['elsa_snow queen']
                },
                player2: {}
            });
        });

        it('hand zone exposes cards via the public getter', function () {
            const { context } = contextRef;
            const player1 = context.player1Object as any;
            const handZone = player1.handZone;

            expect(handZone.cards.length).toBe(1);
            expect(handZone.count).toBe(1);
        });

        it('state stores cardsRefs (not cards)', function () {
            const { context } = contextRef;
            const handZone = (context.player1Object as any).handZone;

            const state = handZone.getState() as any;
            expect(Array.isArray(state.cardsRefs)).toBe(true);
            expect(state.cardsRefs.length).toBe(1);
            expect(typeof state.cardsRefs[0]).toBe('string');
            expect(state.cards).toBeUndefined();
        });

        it('round-trips through getState/setState', function () {
            const { context } = contextRef;
            const handZone = (context.player1Object as any).handZone;

            const captured = handZone.getState();
            const cardsBefore = handZone.cards;

            (handZone as any).state.cardsRefs = [];
            expect(handZone.cards.length).toBe(0);

            handZone.setState(captured);
            expect(handZone.cards.length).toBe(cardsBefore.length);
        });
    });
});
