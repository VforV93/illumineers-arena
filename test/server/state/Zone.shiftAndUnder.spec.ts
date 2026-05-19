// Round-trip integration test for Phase B PR 20: ShiftZone.captor + UnderZone.controller migrated.

describe('ShiftZone/UnderZone state round-trip (Phase B PR 20)', function () {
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

        it('UnderZone.controller is set when a card has its under-zone enabled', function () {
            const { context } = contextRef;
            const character = context.elsaSnowQueen as any;

            character.setUnderZoneEnabled(true);

            const underZone = character.underZone;
            expect(underZone).not.toBeNull();
            expect(underZone.controller).toBe(character);

            const state = underZone.getState() as any;
            expect(state.controller).toBeTruthy();
            expect(typeof state.controller).toBe('string');
            expect(state.controller).toBe(character.uuid);
        });

        it('UnderZone.controller round-trips through getState/setState', function () {
            const { context } = contextRef;
            const character = context.elsaSnowQueen as any;

            character.setUnderZoneEnabled(true);
            const underZone = character.underZone;

            const captured = underZone.getState();
            const controllerBefore = underZone.controller;

            underZone.setState(captured);
            expect(underZone.controller).toBe(controllerBefore);
        });
    });
});
