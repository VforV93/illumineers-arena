describe('Little John - Sir Reginald', function() {
    integration(function(contextRef) {
        describe('[WHAT A BEAUTIFUL BRAWL!] choose one: Hero gains Resist +2 or deal 2 damage to Villain', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['little john_sir reginald'],
                        character: ['robin hood_champion of sherwood']
                    },
                    player2: {
                        character: ['maleficent_monstrous dragon']
                    }
                });
            });

            it('should allow giving Resist +2 to a Hero character this turn', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.littleJohnSirReginald);
                context.player1.clickPrompt('Play Little John');

                // Should see modal choices
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Chosen Hero character gains Resist +2 this turn',
                    'Deal 2 damage to chosen Villain character'
                ]);

                context.player1.clickPrompt('Chosen Hero character gains Resist +2 this turn');

                // Should select a Hero character
                context.player1.clickCard(context.robinHoodChampionOfSherwood);

                // Robin Hood should have Resist +2
                expect(context.robinHoodChampionOfSherwood.hasSomeKeyword('resist')).toBe(true);
            });

            it('should allow dealing 2 damage to a Villain character', function () {
                const { context } = contextRef;

                const maleficentDamageBefore = context.maleficentMonstrousDragon.damage;

                context.player1.clickCard(context.littleJohnSirReginald);
                context.player1.clickPrompt('Play Little John');

                context.player1.clickPrompt('Deal 2 damage to chosen Villain character');

                // Should select a Villain character
                context.player1.clickCard(context.maleficentMonstrousDragon);

                // Maleficent should have 2 damage
                expect(context.maleficentMonstrousDragon.damage).toBe(maleficentDamageBefore + 2);
            });
        });
    });
});
