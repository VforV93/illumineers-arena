// Round-trip integration test for Phase B PR 14: Damage mixin migrated to @statePrimitive + @stateValue.

describe('Damage mixin state round-trip (Phase B PR 14)', function () {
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

        it('attackEnabled (state field) is set when character is in play', function () {
            const { context } = contextRef;
            const character = context.elsaSnowQueen as any;

            const state = character.getState() as any;
            expect(typeof state.attackEnabled).toBe('boolean');
        });

        it('damageValue (state field) defaults to 0 when damage tracking is enabled', function () {
            const { context } = contextRef;
            const character = context.elsaSnowQueen as any;

            const state = character.getState() as any;
            // Character in play has damage tracking enabled (set to 0).
            expect(state.damageValue).toBe(0);
            expect(character.damage).toBe(0);
        });

        it('public damage getter returns the state value via the assert-narrow wrapper', function () {
            const { context } = contextRef;
            const character = context.elsaSnowQueen as any;

            (character as any).damage = 2;
            expect(character.damage).toBe(2);
            expect((character.getState() as any).damageValue).toBe(2);
        });

        it('round-trips through getState/setState', function () {
            const { context } = contextRef;
            const character = context.elsaSnowQueen as any;

            (character as any).damage = 3;
            const captured = character.getState();
            expect((captured as any).damageValue).toBe(3);

            (character as any).damage = 0;
            expect(character.damage).toBe(0);

            character.setState(captured);
            expect((character.getState() as any).damageValue).toBe(3);
            expect(character.damage).toBe(3);
        });
    });
});
