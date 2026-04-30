describe('Taffyta Muttonfudge Sour Speedster', function () {
    integration(function (contextRef) {
        describe('[NEW ROSTER] Once per turn, when this character moves to a location, gain 2 lore.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['taffyta muttonfudge_sour speedster'],
                        location: ['sugar rush speedway_starting line'],
                        lore: 0,
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should gain 2 lore when this character moves to a location', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.taffytaMuttonfudgeSourSpeedster);
                context.player1.clickPrompt('Move to Location');
                context.player1.clickCard(context.sugarRushSpeedwayStartingLine);

                expect(context.player1.lore).toBe(2);
            });
        });
    });
});
