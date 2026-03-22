describe('They Never Come Back', function() {
    integration(function(contextRef) {
        describe('They Never Come Back ability, Up to 2 chosen characters can\'t ready at the start of their next turn. Draw a card.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['they never come back'],
                        deck: ['basil_practiced detective', 'doc_bold knight'],
                        character: [{ card: 'elsa_snow queen', exerted: true }]
                    },
                    player2: {
                        character: [
                            { card: 'pete_games referee', exerted: true },
                            { card: 'jasmine_queen of agrabah', exerted: true }
                        ]
                    }
                });
            });

            it('should draw a card and prevent up to 2 chosen characters from readying', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;
                const initialDeckSize = context.player1.deck.length;

                // Play They Never Come Back
                context.player1.clickCard(context.theyNeverComeBack);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play They Never Come Back',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play They Never Come Back');

                // Should prompt for modal choices
                expect(context.player1).toHaveExactPromptButtons([
                    'Draw a card',
                    'Choose characters that can\'t ready'
                ]);

                // Choose to draw first
                context.player1.clickPrompt('Draw a card');
                expect(context.player1).toHaveExactPromptButtons([
                    'Choose characters that can\'t ready'
                ]);

                // Choose to prevent characters from readying
                context.player1.clickPrompt('Choose characters that can\'t ready');

                // Should be able to select up to 2 characters
                expect(context.player1).toBeAbleToSelectAllOf([
                    context.elsaSnowQueen,
                    context.peteGamesReferee,
                    context.jasmineQueenOfAgrabah
                ]);

                // Select 2 opposing characters
                context.player1.clickCard(context.peteGamesReferee);
                context.player1.clickCard(context.jasmineQueenOfAgrabah);
                context.player1.clickPrompt('Done');

                // Verify card was drawn
                expect(context.player1.hand.length).toBe(initialHandSize); // -1 for playing, +1 for drawing
                expect(context.player1.deck.length).toBe(initialDeckSize - 1);

                // Verify the action card is in discard
                expect(context.theyNeverComeBack).toBeInZone('discard');

                // All characters should still be exerted
                expect(context.elsaSnowQueen.exerted).toBe(true);
                expect(context.peteGamesReferee.exerted).toBe(true);
                expect(context.jasmineQueenOfAgrabah.exerted).toBe(true);

                // Pass to player 2's turn
                context.player1.passAction();

                // At start of player 2's turn, the affected characters should NOT ready
                // Pete and Jasmine were affected, so they stay exerted
                expect(context.peteGamesReferee.exerted).toBe(true);
                expect(context.jasmineQueenOfAgrabah.exerted).toBe(true);

                // Pass player 2's turn
                context.player2.passAction();

                // Pass player 1's turn (Elsa should ready normally as she wasn't affected)
                context.player1.passAction();

                // Pass to next player 2 turn - now Pete and Jasmine should ready normally
                // (the effect only lasts until start of their NEXT turn, which has passed)
                expect(context.peteGamesReferee.exerted).toBe(false);
                expect(context.jasmineQueenOfAgrabah.exerted).toBe(false);
            });

            it('should allow choosing the order of effects (characters first, then draw)', function () {
                const { context } = contextRef;

                const initialDeckSize = context.player1.deck.length;

                context.player1.clickCard(context.theyNeverComeBack);
                context.player1.clickPrompt('Play They Never Come Back');

                // Choose effects in reverse order
                context.player1.clickPrompt('Choose characters that can\'t ready');

                // Select 1 character
                context.player1.clickCard(context.peteGamesReferee);
                context.player1.clickPrompt('Done');

                expect(context.player1).toHaveExactPromptButtons([
                    'Draw a card'
                ]);
                context.player1.clickPrompt('Draw a card');

                // Verify card was drawn
                expect(context.player1.deck.length).toBe(initialDeckSize - 1);

                // Pass to player 2's turn - Pete should not ready
                context.player1.passAction();
                expect(context.peteGamesReferee.exerted).toBe(true);
            });

            it('should allow selecting 0 characters (choosing nothing)', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.theyNeverComeBack);
                context.player1.clickPrompt('Play They Never Come Back');

                context.player1.clickPrompt('Draw a card');
                context.player1.clickPrompt('Choose characters that can\'t ready');

                // Don't select any character
                expect(context.player1).toHaveEnabledPromptButton('Choose nothing');
                context.player1.clickPrompt('Choose nothing');

                // Pass to player 2's turn - all characters should ready normally
                context.player1.passAction();

                // Jasmine and Pete should ready normally since no effect was applied
                expect(context.peteGamesReferee.exerted).toBe(false);
                expect(context.jasmineQueenOfAgrabah.exerted).toBe(false);
            });

            it('should allow selecting only 1 character out of up to 2', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.theyNeverComeBack);
                context.player1.clickPrompt('Play They Never Come Back');

                context.player1.clickPrompt('Draw a card');
                context.player1.clickPrompt('Choose characters that can\'t ready');

                // Select only 1 character
                context.player1.clickCard(context.peteGamesReferee);
                context.player1.clickPrompt('Done');

                // Pass to player 2's turn
                context.player1.passAction();

                // Only Pete should not ready
                expect(context.peteGamesReferee.exerted).toBe(true);
                // Jasmine should ready normally
                expect(context.jasmineQueenOfAgrabah.exerted).toBe(false);
            });
        });

        describe('They Never Come Back with own characters', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['they never come back'],
                        deck: ['basil_practiced detective', 'pete_games referee', 'mickey mouse_brave little tailor'],
                        character: [
                            { card: 'elsa_snow queen', exerted: true },
                            { card: 'doc_bold knight', exerted: true }
                        ]
                    },
                    player2: {
                        character: []
                    }
                });
            });

            it('should be able to target own characters and effect lasts until start of source player\'s next turn', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.theyNeverComeBack);
                context.player1.clickPrompt('Play They Never Come Back');

                context.player1.clickPrompt('Draw a card');
                context.player1.clickPrompt('Choose characters that can\'t ready');

                // Should be able to select own characters
                expect(context.player1).toBeAbleToSelectAllOf([
                    context.elsaSnowQueen,
                    context.docBoldKnight
                ]);

                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickPrompt('Done');

                // Pass to player 2's turn, then back to player 1
                context.player1.passAction();
                context.player2.passAction();

                // At start of player 1's next turn, both should not ready (effect lasts until start of source player's next turn)
                expect(context.elsaSnowQueen.exerted).toBe(true);
                expect(context.docBoldKnight.exerted).toBe(true);

                // Pass player 1's turn and player 2's turn to get to next player 1 turn
                context.player1.passAction();
                context.player2.passAction();

                // Now at the start of player 1's second turn after playing the card, characters should ready normally
                expect(context.elsaSnowQueen.exerted).toBe(false);
                expect(context.docBoldKnight.exerted).toBe(false);
            });
        });
    });
});

