describe('Ruby Chromicon', function () {
    integration(function (contextRef) {
        describe('[RUBY LIGHT] <EXERT> — Chosen character gets +1 strength this turn.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['ruby chromicon'],
                        character: ['elsa_snow queen'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should give +1 strength to chosen character and exert the item', function () {
                const { context } = contextRef;

                const strengthBefore = context.elsaSnowQueen.getStrength();

                context.player1.clickCard(context.rubyChromicon);
                context.player1.clickPrompt('[RUBY LIGHT] <EXERT> — Chosen character gets +1 <STRENGTH> this turn.');
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen.getStrength()).toBe(strengthBefore + 1);
                expect(context.rubyChromicon.exerted).toBe(true);
            });
        });
    });
});
