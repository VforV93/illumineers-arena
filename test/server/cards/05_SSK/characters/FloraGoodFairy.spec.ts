describe('Flora Good Fairy', function () {
    integration(function (contextRef) {
        describe('[FIDDLE FADDLE] While being challenged, this character gets +2 Strength.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'flora_good fairy', exerted: true }]
                    },
                    player2: {
                        character: ['elsa_snow queen'],
                        inkwell: 5
                    }
                });
            });

            it('should banish the attacker using the bonus strength', function () {
                const { context } = contextRef;

                // Flora S=2 normally, W=4. Elsa S=2, W=3.
                // While Flora is being challenged, Flora gets +2 strength → S=4.
                // Flora deals 4 damage to Elsa (W=3) → Elsa banished.
                // Elsa deals 2 damage to Flora (W=4) → Flora survives.
                context.player1.passAction();

                context.player2.clickCard(context.elsaSnowQueen);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.floraGoodFairy);

                expect(context.elsaSnowQueen).toBeInZone('discard');
                expect(context.floraGoodFairy).toBeInZone('character');
                expect(context.floraGoodFairy.damage).toBe(2);
            });
        });
    });
});
