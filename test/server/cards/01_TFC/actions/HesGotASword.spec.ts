describe('He\'s Got a Sword!', function () {
    integration(function (contextRef) {
        describe('[HE\'S GOT A SWORD!] chosen character gets +2 this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['he\'s got a sword!'],
                        character: ['elsa_snow queen'],
                        inkwell: 1
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should give chosen character +2 strength this turn', function () {
                const { context } = contextRef;

                const strengthBefore = context.elsaSnowQueen.getStrength();

                context.player1.clickCard(context.hesGotASword);
                context.player1.clickPrompt('Play He\'s Got a Sword!');
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen.getStrength()).toBe(strengthBefore + 2);
                expect(context.hesGotASword).toBeInZone('discard');
            });

            it('should restore strength at the end of the turn', function () {
                const { context } = contextRef;

                const strengthBefore = context.elsaSnowQueen.getStrength();

                context.player1.clickCard(context.hesGotASword);
                context.player1.clickPrompt('Play He\'s Got a Sword!');
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen.getStrength()).toBe(strengthBefore + 2);

                context.player1.passAction();

                expect(context.elsaSnowQueen.getStrength()).toBe(strengthBefore);
            });

            it('should be able to target opponent characters', function () {
                const { context } = contextRef;

                const strengthBefore = context.peteGamesReferee.getStrength();

                context.player1.clickCard(context.hesGotASword);
                context.player1.clickPrompt('Play He\'s Got a Sword!');
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.peteGamesReferee.getStrength()).toBe(strengthBefore + 2);
            });
        });
    });
});
