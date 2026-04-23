describe('Wee Dingwall Scrappy Lad', function () {
    integration(function (contextRef) {
        describe('[Challenger +2] - gets +2 strength while challenging', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['wee dingwall_scrappy lad']
                    },
                    player2: {
                        character: [{ card: 'pete_games referee', exerted: true }]
                    }
                });
            });

            it('should have the Challenger keyword', function () {
                const { context } = contextRef;
                expect(context.weeDingwallScrappyLad.hasSomeKeyword('challenger')).toBeTrue();
            });

            it('should enter play and be able to challenge with +2 strength bonus', function () {
                const { context } = contextRef;

                // wee dingwall base S:3, with Challenger +2 deals 5 damage — Pete W:3 is banished
                context.player1.clickCard(context.weeDingwallScrappyLad);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.peteGamesReferee).toBeInZone('discard');
            });
        });
    });
});
