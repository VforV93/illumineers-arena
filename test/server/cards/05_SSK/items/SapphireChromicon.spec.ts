describe('Sapphire Chromicon', function () {
    integration(function (contextRef) {
        describe('[SAPPHIRE LIGHT] <EXERT>, 2, Banish one of your items — Gain 2 lore.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['sapphire chromicon', 'ruby chromicon'],
                        inkwell: 10
                    },
                    player2: {}
                });
            });

            it('should exert, spend 2 ink, banish another item, and gain 2 lore', function () {
                const { context } = contextRef;

                const loreBefore = context.player1.lore;

                context.player1.clickCard(context.sapphireChromicon);
                context.player1.clickPrompt('[SAPPHIRE LIGHT] <EXERT>, 2 <INK_COST>, Banish one of your items — Gain 2 lore.');

                context.player1.clickCard(context.rubyChromicon);

                expect(context.sapphireChromicon.exerted).toBe(true);
                expect(context.rubyChromicon).toBeInZone('discard');
                expect(context.player1.lore).toBe(loreBefore + 2);
                expect(context.player1.exertedInkCount).toBe(2);
            });
        });
    });
});
