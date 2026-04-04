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

                expect(context.player1).toHaveEnabledPromptButtons([
                    'Chosen Hero character gains Resist +2 this turn',
                    'Deal 2 damage to chosen Villain character'
                ]);

                context.player1.clickPrompt('Chosen Hero character gains Resist +2 this turn');
                context.player1.clickCard(context.robinHoodChampionOfSherwood);

                expect(context.robinHoodChampionOfSherwood.hasSomeKeyword('resist')).toBe(true);
            });

            it('should allow dealing 2 damage to a Villain character', function () {
                const { context } = contextRef;

                const maleficentDamageBefore = context.maleficentMonstrousDragon.damage;

                context.player1.clickCard(context.littleJohnSirReginald);
                context.player1.clickPrompt('Play Little John');

                context.player1.clickPrompt('Deal 2 damage to chosen Villain character');
                context.player1.clickCard(context.maleficentMonstrousDragon);

                expect(context.maleficentMonstrousDragon.damage).toBe(maleficentDamageBefore + 2);
            });
        });

        describe('when no valid targets exist for a choice', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['little john_sir reginald']
                    },
                    player2: {
                        character: ['maleficent_monstrous dragon']
                    }
                });
            });

            it('should still allow choosing the Villain damage option when no Heroes are in play', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.littleJohnSirReginald);
                context.player1.clickPrompt('Play Little John');

                // No Hero characters in play — damage option should still work
                context.player1.clickPrompt('Deal 2 damage to chosen Villain character');
                context.player1.clickCard(context.maleficentMonstrousDragon);

                expect(context.maleficentMonstrousDragon.damage).toBe(2);
            });
        });
    });
});
