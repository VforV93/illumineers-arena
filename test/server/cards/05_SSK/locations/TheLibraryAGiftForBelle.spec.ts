describe('The Library: A Gift for Belle', function() {
    integration(function(contextRef) {
        describe('The Library: A Gift for Belle\'s ability, whenever a character is banished while here, you may draw a card', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['doc_bold knight', 'basil_practiced detective'],
                        location: [
                            {
                                card: 'the library_a gift for belle',
                                charactersIn: [
                                    'doc_bold knight',
                                    'basil_practiced detective'
                                ]
                            }
                        ]
                    },
                    player2: {
                        character: [{ card: 'pete_games referee', exerted: true }],
                        hand: ['fire the cannons!']
                    }
                });
            });

            it('should trigger when a character is banished while at the location and allow drawing a card', function () {
                const { context } = contextRef;

                const initialHandCount = context.player1.hand.length;

                // Doc challenges Pete and defeats him
                context.player1.clickCard(context.docBoldKnight);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Challenge',
                    'Quest',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Challenge');
                expect(context.player1).toBeAbleToSelectExactly([context.peteGamesReferee]);
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.player1).toHavePrompt('Trigger the ability \'Draw a card\' or pass');
                // The Library ability should trigger
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Trigger',
                    'Pass'
                ]);
                context.player1.clickPrompt('Trigger');

                // Check the number of cards in hand has increased by 1
                expect(context.player1.hand.length).toBe(initialHandCount + 1);

                // Pass the turn
                context.player1.passAction();

                // Player2 uses Fire the Cannons! from hand
                context.player2.clickCard(context.fireTheCannons);
                expect(context.player2).toHaveEnabledPromptButtons([
                    'Play Fire the Cannons!',
                    'Cancel'
                ]);
                context.player2.clickPrompt('Play Fire the Cannons!');

                // Target Basil
                expect(context.player2).toBeAbleToSelectExactly([context.basilPracticedDetective, context.peteGamesReferee]);
                context.player2.clickCard(context.basilPracticedDetective);

                // The Library ability should trigger again and PLAYER1 has a prompt
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Trigger',
                    'Pass'
                ]);
                context.player1.clickPrompt('Trigger');

                // Check the number of cards in hand has increased by 1 again
                expect(context.player1.hand.length).toBe(initialHandCount + 2);
            });


            it('should not increase number of cards in hand if press Pass', function () {
                const { context } = contextRef;

                const initialHandCount = context.player1.hand.length;

                // Doc challenges Pete and defeats him
                context.player1.clickCard(context.docBoldKnight);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Challenge',
                    'Quest',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Challenge');
                expect(context.player1).toBeAbleToSelectExactly([context.peteGamesReferee]);
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.player1).toHavePrompt('Trigger the ability \'Draw a card\' or pass');
                // The Library ability should trigger
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Trigger',
                    'Pass'
                ]);
                context.player1.clickPrompt('Pass');

                // Check the number of cards in hand has NOT increased
                expect(context.player1.hand.length).toBe(initialHandCount);
            });
        });
    });
});