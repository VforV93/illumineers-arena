describe('Gurgi Apple Lover', function() {
    integration(function(contextRef) {
        describe('Gurgi Apple Lover\'s ability [HAPPY DAY] When you play this character, you may remove up to 2 damage from chosen character.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['gurgi_apple lover'],
                        character: [
                            { card: 'elsa_snow queen', damage: 1 },
                            { card: 'basil_practiced detective' }
                        ],
                        inkwell: 4
                    },
                    player2: {}
                });
            });

            it('should heal up to 2 damage from chosen friendly character', function () {
                const { context } = contextRef;

                expect(context.elsaSnowQueen.damage).toBe(1);

                context.player1.clickCard(context.gurgiAppleLover);
                context.player1.clickPrompt('Play Gurgi');

                context.player1.clickCard(context.elsaSnowQueen);

                // Only own characters with damage should be selectable
                expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen]);
                context.player1.setDistributeHealingPromptState(new Map([
                    [context.elsaSnowQueen, 2]
                ]));

                // Should heal exactly 2 damage
                expect(context.elsaSnowQueen.damage).toBe(0);
            });

            it('should allow choosing nothing when no heal is needed', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.gurgiAppleLover);
                context.player1.clickPrompt('Play Gurgi');

                context.player1.clickPrompt('Choose nothing');
                expect(context.elsaSnowQueen.damage).toBe(1);
            });
        });
    });
});
