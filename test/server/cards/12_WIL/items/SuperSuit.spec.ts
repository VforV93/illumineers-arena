describe('Super Suit', function () {
    integration(function (contextRef) {
        describe('[Simple, Elegant] - gain 1 lore when played if a Hero is in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['super suit'],
                        character: ['elsa_snow queen'],  // Hero character
                        inkwell: 5,
                        lore: 3
                    },
                    player2: {}
                });
            });

            it('should gain 1 lore when a Hero character is in play', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.superSuit);
                context.player1.clickPrompt('Play Super Suit');

                expect(context.player1.lore).toBe(4);
                expect(context.superSuit).toBeInZone('item');
            });
        });

        describe('[Simple, Elegant] - does NOT gain lore without a Hero', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['super suit'],
                        character: ['pete_games referee'],  // Villain, not Hero
                        inkwell: 5,
                        lore: 3
                    },
                    player2: {}
                });
            });

            it('should not gain lore when no Hero character is in play', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.superSuit);
                context.player1.clickPrompt('Play Super Suit');

                expect(context.player1.lore).toBe(3);
            });
        });

        describe('[Suit Up] - draw a card if a Hero character was played this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['super suit'],
                        hand: ['elsa_snow queen'],  // Hero
                        deck: ['doc_bold knight', 'pete_games referee'],
                        inkwell: 10
                    },
                    player2: {}
                });
            });

            it('should draw a card when a Hero character was played this turn', function () {
                const { context } = contextRef;

                // Play Elsa (Hero) first
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Play Elsa');

                const handSizeAfterElsa = context.player1.hand.length;

                // Now use Suit Up
                context.player1.clickCard(context.superSuit);
                context.player1.clickPrompt('[Suit Up] <EXERT>, 2 <INK_COST> — If you played a Hero character this turn, draw a card.');

                expect(context.player1.hand.length).toBe(handSizeAfterElsa + 1);
                expect(context.superSuit.exerted).toBeTrue();
            });

            it('should not draw if no Hero played this turn', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                // Don't play Elsa — just use Suit Up directly
                context.player1.clickCard(context.superSuit);
                context.player1.clickPrompt('[Suit Up] <EXERT>, 2 <INK_COST> — If you played a Hero character this turn, draw a card.');

                // Condition fails — no draw
                expect(context.player1.hand.length).toBe(initialHandSize);
            });
        });
    });
});
