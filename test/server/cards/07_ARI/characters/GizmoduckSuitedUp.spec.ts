describe('Gizmoduck - Suited Up', function() {
    integration(function(contextRef) {
        describe('[BLATHERING BLATHERSKITE] This character can challenge ready damaged characters', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['gizmoduck_suited up']
                    },
                    player2: {
                        character: [
                            { card: 'maleficent_monstrous dragon', damage: 2 },
                            { card: 'elsa_snow queen', exerted: true }
                        ]
                    }
                });
            });

            it('should be able to challenge a ready damaged character', function () {
                const { context } = contextRef;

                // Gizmoduck should be able to challenge
                context.player1.clickCard(context.gizmoduckSuitedUp);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Challenge',
                    'Quest',
                    'Cancel'
                ]);

                context.player1.clickPrompt('Challenge');

                // Should be able to select Maleficent (ready but damaged) and Elsa (exerted)
                expect(context.player1).toBeAbleToSelectExactly([
                    context.maleficentMonstrousDragon,
                    context.elsaSnowQueen
                ]);

                // Challenge the ready damaged character — this verifies the ability works
                context.player1.clickCard(context.maleficentMonstrousDragon);
            });
        });

        describe('should also be able to challenge exerted characters normally', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['gizmoduck_suited up']
                    },
                    player2: {
                        character: [{ card: 'elsa_snow queen', exerted: true }]
                    }
                });
            });

            it('should challenge exerted characters as normal', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.gizmoduckSuitedUp);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.gizmoduckSuitedUp.exerted).toBe(true);
            });
        });
    });
});
