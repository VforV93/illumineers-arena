describe('Kristoff Reindeer Keeper', function () {
    integration(function (contextRef) {
        describe('[SONG OF THE HERD] For each song card in your discard, you pay 1 less to play this character.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['kristoff_reindeer keeper'],
                        discard: [
                            'we know the way',
                            'try everything',
                            'ever as before',
                            'blast from your past'
                        ],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should reduce cost by 1 for each song in discard (4 songs → -4 cost)', function () {
                const { context } = contextRef;

                // Base cost 9, 4 songs in discard → cost 5 (can pay with 5 ink)
                context.player1.clickCard(context.kristoffReindeerKeeper);
                context.player1.clickPrompt('Play Kristoff');
                context.player1.clickPrompt('Play Ready');

                expect(context.kristoffReindeerKeeper).toBeInZone('character');
            });
        });
    });
});
