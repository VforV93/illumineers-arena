// Round-trip integration test for Phase B PR 15: InPlayCard 4 state fields migrated.

describe('InPlayCard state round-trip (Phase B PR 15)', function () {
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

        it('all 4 state fields are present in state with expected types', function () {
            const { context } = contextRef;
            const character = context.elsaSnowQueen as any;

            const state = character.getState() as any;
            expect(typeof state.mostRecentInPlayIdValue).toBe('number');
            expect(state.pendingDefeatFlag === false || state.pendingDefeatFlag === true || state.pendingDefeatFlag === null).toBe(true);
            expect(state.disableOngoingEffectsForDefeatFlag === false || state.disableOngoingEffectsForDefeatFlag === true || state.disableOngoingEffectsForDefeatFlag === null).toBe(true);
            expect(state.parentCardRef === null || (typeof state.parentCardRef === 'object' && state.parentCardRef.isRef === true)).toBe(true);
        });

        it('public pendingDefeat getter returns boolean (in-play character has it enabled to false)', function () {
            const { context } = contextRef;
            const character = context.elsaSnowQueen as any;

            expect(character.pendingDefeat).toBe(false);
        });

        it('inPlayId getter returns the mostRecentInPlayIdValue', function () {
            const { context } = contextRef;
            const character = context.elsaSnowQueen as any;

            const state = character.getState() as any;
            expect(character.inPlayId).toBe(state.mostRecentInPlayIdValue);
        });

        it('round-trips all 4 fields through getState/setState', function () {
            const { context } = contextRef;
            const character = context.elsaSnowQueen as any;

            const captured = character.getState();

            // Mutate via direct state to simulate state changes during play.
            (character as any).state.pendingDefeatFlag = true;
            (character as any).state.mostRecentInPlayIdValue = 999;
            const mutated = character.getState() as any;
            expect(mutated.pendingDefeatFlag).toBe(true);
            expect(mutated.mostRecentInPlayIdValue).toBe(999);

            // Restore from captured snapshot.
            character.setState(captured);
            const restored = character.getState() as any;
            expect(restored.pendingDefeatFlag).toBe((captured as any).pendingDefeatFlag);
            expect(restored.mostRecentInPlayIdValue).toBe((captured as any).mostRecentInPlayIdValue);
            expect(restored.disableOngoingEffectsForDefeatFlag).toBe((captured as any).disableOngoingEffectsForDefeatFlag);
            expect(restored.parentCardRef).toEqual((captured as any).parentCardRef);
        });
    });
});
