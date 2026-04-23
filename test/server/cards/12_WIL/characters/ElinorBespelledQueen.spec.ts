describe('Elinor Bespelled Queen', function () {
    integration(function (contextRef) {
        describe('[Challenger +2] - gets +2 strength while challenging', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['elinor_bespelled queen'],
                        inkwell: 5
                    },
                    player2: {
                        character: [{ card: 'pete_games referee', exerted: true }]
                    }
                });
            });

            it('should have the Challenger keyword', function () {
                const { context } = contextRef;
                expect(context.elinorBespelledQueen.hasSomeKeyword('challenger')).toBeTrue();
            });

            it('should enter play and be challengeable with +2 strength bonus', function () {
                const { context } = contextRef;

                // elinor base S:3, with Challenger +2 she deals 5 damage while challenging
                // pete W:3 — will be banished
                context.player1.clickCard(context.elinorBespelledQueen);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.peteGamesReferee).toBeInZone('discard');
            });
        });
    });
});
