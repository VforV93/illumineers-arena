// Round-trip integration test for Phase B PR 16: CharacterProperties 3 state fields migrated.

describe('CharacterProperties state round-trip (Phase B PR 16)', function () {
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

        it('parentLocationRef defaults to null when not at a location', function () {
            const { context } = contextRef;
            const character = context.elsaSnowQueen as any;

            const state = character.getState() as any;
            expect(state.parentLocationRef).toBeNull();
            expect(character.parentLocation).toBeNull();
        });

        it('shiftZoneRef state shape (null or ref)', function () {
            const { context } = contextRef;
            const character = context.elsaSnowQueen as any;

            const state = character.getState() as any;
            expect(state.shiftZoneRef === null || (typeof state.shiftZoneRef === 'object' && state.shiftZoneRef.isRef === true)).toBe(true);
        });

        it('lastPlayerToModifyHpRef defaults to null', function () {
            const { context } = contextRef;
            const character = context.elsaSnowQueen as any;

            const state = character.getState() as any;
            expect(state.lastPlayerToModifyHpRef).toBeNull();
        });

        it('round-trips all 3 fields through getState/setState', function () {
            const { context } = contextRef;
            const character = context.elsaSnowQueen as any;

            const captured = character.getState();

            (character as any).state.parentLocationRef = null;
            (character as any).state.shiftZoneRef = null;
            (character as any).state.lastPlayerToModifyHpRef = null;

            character.setState(captured);
            const restored = character.getState() as any;
            expect(restored.parentLocationRef).toEqual((captured as any).parentLocationRef);
            expect(restored.shiftZoneRef).toEqual((captured as any).shiftZoneRef);
            expect(restored.lastPlayerToModifyHpRef).toEqual((captured as any).lastPlayerToModifyHpRef);
        });
    });
});
