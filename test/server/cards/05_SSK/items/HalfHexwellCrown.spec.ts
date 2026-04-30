describe('Half Hexwell Crown', function () {
    integration(function (contextRef) {
        describe('[AN UNEXPECTED FIND] <EXERT>, 2 — Draw a card.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['half hexwell crown'],
                        deck: ['elsa_snow queen', 'flounder_voice of reason'],
                        inkwell: 10
                    },
                    player2: {}
                });
            });

            it('should draw a card and exert the item', function () {
                const { context } = contextRef;

                const handSizeBefore = context.player1.hand.length;

                context.player1.clickCard(context.halfHexwellCrown);
                context.player1.clickPrompt('[AN UNEXPECTED FIND] <EXERT>, 2 <INK_COST> — Draw a card.');

                expect(context.player1.hand.length).toBe(handSizeBefore + 1);
                expect(context.halfHexwellCrown.exerted).toBe(true);
                expect(context.player1.exertedInkCount).toBe(2);
            });
        });

        describe('[A PERILOUS POWER] <EXERT>, 2, Discard a card — Exert chosen character.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['half hexwell crown'],
                        hand: ['elsa_snow queen'],
                        inkwell: 10
                    },
                    player2: {
                        character: ['flounder_voice of reason']
                    }
                });
            });

            it('should exert the item, spend 2 ink, discard a card, and exert chosen character', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.halfHexwellCrown);
                context.player1.clickPrompt('[A PERILOUS POWER] <EXERT>, 2 <INK_COST>, Discard a card — Exert chosen character.');

                // Select target first, then discard cost
                context.player1.clickCard(context.flounderVoiceOfReason);
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.halfHexwellCrown.exerted).toBe(true);
                expect(context.elsaSnowQueen).toBeInZone('discard');
                expect(context.flounderVoiceOfReason.exerted).toBe(true);
                expect(context.player1.exertedInkCount).toBe(2);
            });
        });
    });
});
