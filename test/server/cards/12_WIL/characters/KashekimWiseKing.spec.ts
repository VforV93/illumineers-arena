describe('Kashekim Wise King', function () {
    integration(function (contextRef) {
        // =====================================================================
        // [Strength in Memory] — end of turn with 2+ cards put into discard this turn → optional ink top of deck
        // =====================================================================
        describe('[Strength in Memory] - optional trigger fires when 2+ cards are put into discard this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        // kashekim stays alive (W:6); lenny (S:0, W:2) and agustin (S:2, W:2) will be banished
                        character: ['kashekim_wise king', 'lenny_toy binoculars', 'agustin madrigal_clumsy dad'],
                        deck: ['elsa_snow queen'],
                        inkwell: 5
                    },
                    player2: {
                        // pete (S:3): survives challenges from lenny and agustin
                        character: [{ card: 'pete_games referee', exerted: true }]
                    }
                });
            });

            it('should offer optional trigger and ink top of deck when accepted', function () {
                const { context } = contextRef;

                const initialDeckSize = context.player1.deck.length;
                const initialInkwellSize = context.player1.inkwell.length;

                // Challenge 1: lenny (S:0, W:2) vs pete (S:3) → lenny banished (1 card into discard this turn)
                context.player1.clickCard(context.lennyToyBinoculars);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);
                expect(context.lennyToyBinoculars).toBeInZone('discard');

                // Challenge 2: agustin (S:2, W:2) vs pete (S:3) → agustin banished (2 cards into discard this turn)
                context.player1.clickCard(context.agustinMadrigalClumsyDad);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);
                expect(context.agustinMadrigalClumsyDad).toBeInZone('discard');

                // End player1's turn — [Strength in Memory] optional trigger fires
                context.player1.passAction();

                // Accept the optional trigger
                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Trigger');

                // Top card of deck (Elsa) is inked
                expect(context.player1.deck.length).toBe(initialDeckSize - 1);
                expect(context.player1.inkwell.length).toBe(initialInkwellSize + 1);
            });
        });

        describe('[Strength in Memory] - passing the optional trigger leaves deck unchanged', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['kashekim_wise king', 'lenny_toy binoculars', 'agustin madrigal_clumsy dad'],
                        deck: ['elsa_snow queen'],
                        inkwell: 5
                    },
                    player2: {
                        character: [{ card: 'pete_games referee', exerted: true }]
                    }
                });
            });

            it('should not ink the deck when the optional trigger is passed', function () {
                const { context } = contextRef;

                const initialDeckSize = context.player1.deck.length;
                const initialInkwellSize = context.player1.inkwell.length;

                // Put 2 cards into discard via banishment
                context.player1.clickCard(context.lennyToyBinoculars);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);

                context.player1.clickCard(context.agustinMadrigalClumsyDad);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);

                // End turn — trigger fires but pass it
                context.player1.passAction();

                context.player1.clickPrompt('Pass');

                // Deck and inkwell unchanged
                expect(context.player1.deck.length).toBe(initialDeckSize);
                expect(context.player1.inkwell.length).toBe(initialInkwellSize);
            });
        });

        describe('[Strength in Memory] - does NOT trigger with fewer than 2 cards in discard this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['kashekim_wise king', 'lenny_toy binoculars'],
                        deck: ['elsa_snow queen'],
                        inkwell: 5
                    },
                    player2: {
                        character: [{ card: 'pete_games referee', exerted: true }]
                    }
                });
            });

            it('should not trigger when fewer than 2 cards were put into discard this turn', function () {
                const { context } = contextRef;

                const initialDeckSize = context.player1.deck.length;
                const initialInkwellSize = context.player1.inkwell.length;

                // Only 1 card banished this turn
                context.player1.clickCard(context.lennyToyBinoculars);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);
                expect(context.lennyToyBinoculars).toBeInZone('discard');

                // End turn — no Trigger/Pass prompt (condition not met)
                context.player1.passAction();

                // Deck and inkwell unchanged
                expect(context.player1.deck.length).toBe(initialDeckSize);
                expect(context.player1.inkwell.length).toBe(initialInkwellSize);
            });
        });
    });
});
