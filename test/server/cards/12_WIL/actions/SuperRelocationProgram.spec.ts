describe('Super Relocation Program', function () {
    integration(function (contextRef) {
        describe('returns a Hero character and draws 2 cards', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['super relocation program'],
                        // Elsa is Hero subtype
                        character: ['elsa_snow queen'],
                        deck: ['pete_games referee', 'doc_bold knight'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should return a Hero character to hand and draw 2 cards', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.superRelocationProgram);
                context.player1.clickPrompt('Play Super Relocation Program');

                // Select Elsa (Hero)
                context.player1.clickCard(context.elsaSnowQueen);

                // Elsa returned to hand, Super Relocation goes to discard
                expect(context.elsaSnowQueen).toBeInZone('hand');
                expect(context.superRelocationProgram).toBeInZone('discard');

                // Drew 2 cards (-1 for playing action, +1 Elsa returned, +2 drawn)
                // Initial: 1 (just the action). After: +1 (Elsa) + 2 (drew) - 1 (played action) = 3
                expect(context.player1.hand.length).toBe(initialHandSize - 1 + 1 + 2);
            });
        });

        describe('returns a non-Hero character without drawing', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['super relocation program'],
                        // Pete is not a Hero
                        character: ['pete_games referee'],
                        deck: ['doc_bold knight', 'elsa_snow queen'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should return a non-Hero character to hand without drawing 2 cards', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.superRelocationProgram);
                context.player1.clickPrompt('Play Super Relocation Program');

                context.player1.clickCard(context.peteGamesReferee);

                expect(context.peteGamesReferee).toBeInZone('hand');
                expect(context.superRelocationProgram).toBeInZone('discard');

                // No extra draw — only Pete returned, action went to discard
                expect(context.player1.hand.length).toBe(initialHandSize - 1 + 1);
            });
        });
    });
});
