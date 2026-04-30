describe('Retrosphere', function () {
    integration(function (contextRef) {
        describe('[EXTRACT OF AMETHYST] 2, Banish this item — Return chosen character, item, or location with cost 3 or less to their player\'s hand.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['retrosphere'],
                        inkwell: 10
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should banish the item and return chosen character to their player\'s hand', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.retrosphere);
                context.player1.clickPrompt('[EXTRACT OF AMETHYST] 2 <INK_COST>, Banish this item — Return chosen character, item, or location with cost 3 or less to their player\'s hand.');
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.retrosphere).toBeInZone('discard');
                expect(context.elsaSnowQueen).toBeInZone('hand');
                expect(context.player1.exertedInkCount).toBe(2);
            });
        });
    });
});
