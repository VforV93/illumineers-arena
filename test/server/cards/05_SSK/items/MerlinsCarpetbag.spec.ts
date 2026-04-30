describe('Merlin\'s Carpetbag', function () {
    integration(function (contextRef) {
        describe('[HOCKETY POCKETY] <EXERT>, 1 — Return an item card from your discard to your hand.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['merlin\'s carpetbag'],
                        discard: ['ruby chromicon'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should return an item from discard to hand', function () {
                const { context } = contextRef;

                expect(context.rubyChromicon).toBeInZone('discard');

                context.player1.clickCard(context.merlinsCarpetbag);
                context.player1.clickPrompt('[HOCKETY POCKETY] <EXERT>, 1 <INK_COST> — Return an item card from your discard to your hand.');
                context.player1.clickCard(context.rubyChromicon);

                expect(context.rubyChromicon).toBeInZone('hand');
                expect(context.merlinsCarpetbag.exerted).toBe(true);
                expect(context.player1.exertedInkCount).toBe(1);
            });
        });
    });
});
