describe('Tipo Growing Son', function () {
    integration(function (contextRef) {
        describe('[MEASURE ME AGAIN] When you play this character, you may put a card from your hand into your inkwell facedown and exerted.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['tipo_growing son', 'elsa_snow queen'],
                        inkwell: 2
                    }
                });
            });

            it('should allow putting a card from hand into inkwell when played', function () {
                const { context } = contextRef;

                const initialInkwellSize = context.player1.inkwell.length;

                context.player1.clickCard(context.tipoGrowingSon);
                context.player1.clickPrompt('Play Tipo');

                // Choose Elsa to ink
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen).toBeInZone('inkwell');
                expect(context.player1.inkwell.length).toBe(initialInkwellSize + 1);
            });

            it('should allow choosing nothing when played', function () {
                const { context } = contextRef;

                const initialInkwellSize = context.player1.inkwell.length;

                context.player1.clickCard(context.tipoGrowingSon);
                context.player1.clickPrompt('Play Tipo');

                context.player1.clickPrompt('Choose nothing');

                expect(context.player1.inkwell.length).toBe(initialInkwellSize);
            });
        });
    });
});
