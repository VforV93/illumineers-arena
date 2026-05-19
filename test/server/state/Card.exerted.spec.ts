// Round-trip integration test for Phase B PR 13: PlayableCard.exerted migrated to @stateValue.

describe('PlayableCard.exerted round-trip (Phase B PR 13)', function () {
    integration(function (contextRef) {
        beforeEach(function () {
            return contextRef.setupTestAsync({
                phase: 'action',
                player1: {
                    character: ['elsa_snow queen']
                },
                player2: {}
            });
        });

        it('exertedFlag (state field) is set when character is in play', function () {
            const { context } = contextRef;
            const character = context.elsaSnowQueen as any;

            const state = character.getState() as any;
            expect(state.exertedFlag === false || state.exertedFlag === true).toBe(true);
        });

        it('public exerted getter returns the state value', function () {
            const { context } = contextRef;
            const character = context.elsaSnowQueen as any;

            const state = character.getState() as any;
            expect(character.exerted).toBe(state.exertedFlag);
        });

        it('exert() / ready() flip the exertedFlag through the accessor', function () {
            const { context } = contextRef;
            const character = context.elsaSnowQueen as any;

            character.exert();
            expect(character.exerted).toBe(true);
            expect((character.getState() as any).exertedFlag).toBe(true);

            character.ready();
            expect(character.exerted).toBe(false);
            expect((character.getState() as any).exertedFlag).toBe(false);
        });

        it('round-trips through getState/setState', function () {
            const { context } = contextRef;
            const character = context.elsaSnowQueen as any;

            character.exert();
            const captured = character.getState();
            expect((captured as any).exertedFlag).toBe(true);

            character.ready();
            expect((character.getState() as any).exertedFlag).toBe(false);

            character.setState(captured);
            expect((character.getState() as any).exertedFlag).toBe(true);
            expect(character.exerted).toBe(true);
        });
    });
});
