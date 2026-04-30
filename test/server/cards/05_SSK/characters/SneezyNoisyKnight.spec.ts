describe('Sneezy Noisy Knight', function () {
    integration(function (contextRef) {
        describe('[HEADWIND] When you play this character, chosen Knight character gains Challenger +2 this turn.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['sneezy_noisy knight'],
                        character: ['doc_bold knight'],
                        inkwell: 5
                    },
                    player2: {
                        character: [{ card: 'elsa_snow queen', exerted: true }]
                    }
                });
            });

            it('should give chosen Knight Challenger +2, allowing it to banish what it could not before', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.sneezyNoisyKnight);
                context.player1.clickPrompt('Play Sneezy');

                // Target Doc (Knight) for Challenger +2
                context.player1.clickCard(context.docBoldKnight);

                // Doc base S=2, with Challenger+2 → 4 vs Elsa W=4 → banished
                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen).toBeInZone('discard');
            });
        });
    });
});
