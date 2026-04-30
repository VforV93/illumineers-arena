describe('Minnie Mouse Compassionate Friend', function () {
    integration(function (contextRef) {
        describe('[PATCH THEM UP] Whenever this character quests, you may remove up to 2 damage from chosen character.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'minnie mouse_compassionate friend',
                            { card: 'elsa_snow queen', damage: 2 }
                        ],
                        inkwell: 10
                    },
                    player2: {}
                });
            });

            it('should remove up to 2 damage from chosen character when questing', function () {
                const { context } = contextRef;

                expect(context.elsaSnowQueen.damage).toBe(2);

                context.player1.clickCard(context.minnieMouseCompassionateFriend);
                context.player1.clickPrompt('Quest');

                // [PATCH THEM UP] fires — select Elsa as target
                expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen]);
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.setDistributeHealingPromptState(new Map([
                    [context.elsaSnowQueen, 2]
                ]));

                expect(context.elsaSnowQueen.damage).toBe(0);
            });

            it('should allow declining to heal when questing', function () {
                const { context } = contextRef;

                expect(context.elsaSnowQueen.damage).toBe(2);

                context.player1.clickCard(context.minnieMouseCompassionateFriend);
                context.player1.clickPrompt('Quest');

                // Choose nothing — no healing
                context.player1.clickPrompt('Choose nothing');

                expect(context.elsaSnowQueen.damage).toBe(2);
            });
        });
    });
});
