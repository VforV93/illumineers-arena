describe('Munchings And Crunchings', function() {
    integration(function(contextRef) {
        describe('Munchings And Crunchings\'s ability [WHAT A JUICY APPLE] Exert to remove up to 2 damage from chosen character', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['munchings and crunchings'],
                        character: [
                            { card: 'elsa_snow queen', damage: 1 },
                            { card: 'basil_practiced detective' }
                        ],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should exert to remove 2 damage from chosen character', function () {
                const { context } = contextRef;

                expect(context.elsaSnowQueen.damage).toBe(1);
                expect(context.munchingsAndCrunchings.exerted).toBeFalse();

                context.player1.clickCard(context.munchingsAndCrunchings);
                expect(context.player1).toHaveEnabledPromptButton('[WHAT A JUICY APPLE] <EXERT> — Remove up to 2 damage from chosen character.');
                context.player1.clickPrompt('[WHAT A JUICY APPLE] <EXERT> — Remove up to 2 damage from chosen character.');

                expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen, context.basilPracticedDetective]);

                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.setDistributeHealingPromptState(new Map([
                    [context.elsaSnowQueen, 2]
                ]));

                // Elsa should have 2 less damage
                expect(context.elsaSnowQueen.damage).toBe(0);
                // Item should be exerted
                expect(context.munchingsAndCrunchings.exerted).toBeTrue();
            });
        });
    });
});
