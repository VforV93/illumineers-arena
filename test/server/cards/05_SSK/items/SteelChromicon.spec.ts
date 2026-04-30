describe('Steel Chromicon', function () {
    integration(function (contextRef) {
        describe('[STEEL LIGHT] <EXERT> — Deal 1 damage to chosen character.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['steel chromicon'],
                        inkwell: 10
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should deal 1 damage to chosen character and exert the item', function () {
                const { context } = contextRef;

                expect(context.elsaSnowQueen.damage).toBe(0);

                context.player1.clickCard(context.steelChromicon);
                context.player1.clickPrompt('[STEEL LIGHT] <EXERT> — Deal 1 damage to chosen character.');
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen.damage).toBe(1);
                expect(context.steelChromicon.exerted).toBe(true);
            });
        });
    });
});
