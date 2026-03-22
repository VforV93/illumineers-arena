describe('Show Me More!', function() {
    integration(function(contextRef) {
        describe('Show Me More!\'s ability, Each player draws 3 cards.', function() {
            describe('when each player can draw 3', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['show me more!'],
                            inkwell: ['elsa_snow queen', 'basil_practiced detective'],
                            deck: ['doc_bold knight', 'pete_games referee', 'be prepared', 'genie_wish fulfilled']
                        },
                        player2: {
                            deck: ['jasmine_queen of agrabah', 'fire the cannons!', 'smash']
                        }
                    });
                });

                it('should make each player draw 3 cards when played', function () {
                    const { context } = contextRef;

                    const initialPlayer1HandSize = context.player1.hand.length;
                    const initialPlayer1DeckSize = context.player1.deck.length;
                    const initialPlayer2HandSize = context.player2.hand.length;
                    const initialPlayer2DeckSize = context.player2.deck.length;

                    // Play Show Me More!
                    context.player1.clickCard(context.showMeMore);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Play Show Me More!',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Play Show Me More!');

                    // Verify that player1 drew 3 cards (hand size: -1 for playing the card, +3 for drawing)
                    expect(context.player1.hand.length).toBe(initialPlayer1HandSize + 2);
                    expect(context.player1.deck.length).toBe(initialPlayer1DeckSize - 3);
                    expect(context.docBoldKnight).toBeInZone('hand');
                    expect(context.peteGamesReferee).toBeInZone('hand');
                    expect(context.bePrepared).toBeInZone('hand');

                    // Verify that player2 also drew 3 cards
                    expect(context.player2.hand.length).toBe(initialPlayer2HandSize + 3);
                    expect(context.player2.deck.length).toBe(initialPlayer2DeckSize - 3);
                    expect(context.jasmineQueenOfAgrabah).toBeInZone('hand');
                    expect(context.fireTheCannons).toBeInZone('hand');
                    expect(context.smash).toBeInZone('hand');

                    // Verify the action card is in discard
                    expect(context.showMeMore).toBeInZone('discard');
                });
            });

            describe('when a player has fewer than 3 cards in deck', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['show me more!'],
                            inkwell: ['elsa_snow queen', 'basil_practiced detective'],
                            deck: ['doc_bold knight', 'pete_games referee', 'be prepared']
                        },
                        player2: {
                            deck: ['jasmine_queen of agrabah', 'fire the cannons!']
                        }
                    });
                });

                it('should draw as many cards as possible for that player', function () {
                    const { context } = contextRef;

                    const initialPlayer1HandSize = context.player1.hand.length;
                    const initialPlayer2HandSize = context.player2.hand.length;

                    context.player1.clickCard(context.showMeMore);
                    context.player1.clickPrompt('Play Show Me More!');

                    expect(context.player1.hand.length).toBe(initialPlayer1HandSize + 2);
                    expect(context.player1.deck.length).toBe(0);
                    expect(context.docBoldKnight).toBeInZone('hand');
                    expect(context.peteGamesReferee).toBeInZone('hand');
                    expect(context.bePrepared).toBeInZone('hand');

                    expect(context.player2.hand.length).toBe(initialPlayer2HandSize + 2);
                    expect(context.player2.deck.length).toBe(0);
                    expect(context.jasmineQueenOfAgrabah).toBeInZone('hand');
                    expect(context.fireTheCannons).toBeInZone('hand');
                });
            });
        });
    });
});

