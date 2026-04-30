describe('Shield of Arendelle', function () {
    integration(function (contextRef) {
        describe('[DEFLECT] Banish this item — Chosen character gains Resist +1 until the start of your next turn.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['shield of arendelle'],
                        character: ['elsa_snow queen'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should banish the item and give Resist +1 to chosen character', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.shieldOfArendelle);
                context.player1.clickPrompt('[DEFLECT] Banish this item — Chosen character gains Resist +1 until the start of your next turn.');
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.shieldOfArendelle).toBeInZone('discard');
                expect(context.elsaSnowQueen).toBeInZone('character');
            });
        });
    });
});
