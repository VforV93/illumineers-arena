describe('Plate Armor', function () {
    integration(function (contextRef) {
        describe('[WELL CRAFTED] <EXERT> — Chosen character gains Resist +2 until the start of your next turn.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['plate armor'],
                        character: ['elsa_snow queen'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should exert and give Resist +2 to chosen character', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.plateArmor);
                context.player1.clickPrompt('[WELL CRAFTED] <EXERT> — Chosen character gains Resist +2 until the start of your next turn.');
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.plateArmor.exerted).toBe(true);
                expect(context.elsaSnowQueen).toBeInZone('character');
            });
        });
    });
});
