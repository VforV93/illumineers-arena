describe('Donald Duck Daisy\'s Date', function () {
    integration(function (contextRef) {
        describe('[PLUCKY PLAY] Whenever this character challenges another character, each opponent loses 1 lore.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['donald duck_daisy\'s date']
                    },
                    player2: {
                        character: [{ card: 'elsa_snow queen', exerted: true }],
                        lore: 5
                    }
                });
            });

            it('should make each opponent lose 1 lore when challenging', function () {
                const { context } = contextRef;

                expect(context.player2.lore).toBe(5);

                context.player1.clickCard(context.donaldDuckDaisysDate);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.player2.lore).toBe(4);
                expect(context.donaldDuckDaisysDate).toBeInZone('character');
            });

            it('should not lose lore when not challenging', function () {
                const { context } = contextRef;

                expect(context.player2.lore).toBe(5);

                context.player1.clickCard(context.donaldDuckDaisysDate);
                context.player1.clickPrompt('Quest');

                expect(context.player2.lore).toBe(5);
            });
        });
    });
});
