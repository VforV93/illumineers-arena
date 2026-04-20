describe('Strange Things', function () {
    integration(function (contextRef) {
        describe('up to 2 characters can\'t quest until start of next turn, then draw a card', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['strange things'],
                        character: ['elsa_snow queen'],
                        deck: ['doc_bold knight', 'pete_games referee'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['basil_practiced detective']
                    }
                });
            });

            it('should prevent chosen characters from questing until start of next turn', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.strangeThings);
                context.player1.clickPrompt('Play Strange Things');

                // Choose up to 2 characters (mode UpTo)
                expect(context.player1).toBeAbleToSelectAllOf([context.elsaSnowQueen, context.basilPracticedDetective]);
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickCard(context.basilPracticedDetective);
                context.player1.clickPrompt('Done');

                // Both chars can't quest
                context.player1.clickCard(context.elsaSnowQueen);
                expect(context.player1).not.toHaveEnabledPromptButton('Quest');
            });

            it('should draw a card after the targeting', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.strangeThings);
                context.player1.clickPrompt('Play Strange Things');

                // Skip targeting (choose no cards)
                context.player1.clickPrompt('Choose nothing');

                // Song went to discard (-1), drew card (+1)
                expect(context.player1.hand.length).toBe(initialHandSize - 1 + 1);
                expect(context.strangeThings).toBeInZone('discard');
            });

            it('should restore quest ability at start of next turn', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.strangeThings);
                context.player1.clickPrompt('Play Strange Things');

                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Done');

                context.player1.passAction();
                context.player2.passAction();

                // Start of player1's next turn — restriction should expire
                context.player1.clickCard(context.elsaSnowQueen);
                expect(context.player1).toHaveEnabledPromptButton('Quest');
            });
        });
    });
});
