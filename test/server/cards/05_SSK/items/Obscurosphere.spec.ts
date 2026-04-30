describe('Obscurosphere', function () {
    integration(function (contextRef) {
        describe('[EXTRACT OF EMERALD] 2, Banish this item — Your characters gain Ward until the start of your next turn.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['obscurosphere'],
                        character: ['elsa_snow queen', 'flounder_voice of reason'],
                        inkwell: 10
                    },
                    player2: {}
                });
            });

            it('should banish the item and grant Ward to all your characters', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.obscurosphere);
                context.player1.clickPrompt('[EXTRACT OF EMERALD] 2 <INK_COST>, Banish this item — Your characters gain Ward until the start of your next turn.');

                expect(context.obscurosphere).toBeInZone('discard');
                expect(context.player1.exertedInkCount).toBe(2);
                expect(context.elsaSnowQueen).toBeInZone('character');
                expect(context.flounderVoiceOfReason).toBeInZone('character');
            });
        });
    });
});
