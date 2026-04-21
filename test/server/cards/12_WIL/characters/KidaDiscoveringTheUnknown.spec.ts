describe('Kida Discovering the Unknown', function () {
    integration(function (contextRef) {
        // =====================================================================
        // [Read the Runes] — optional ink top of deck when questing with 2+ cards discarded
        // IMPORTANT: do NOT use discard: [...] setup — use combat to put cards in discard this turn
        // =====================================================================
        describe('[Read the Runes] - inks top of deck when questing with 2+ cards in discard this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['kida_discovering the unknown', 'lenny_toy binoculars', 'agustin madrigal_clumsy dad'],
                        deck: ['elsa_snow queen'],
                        inkwell: 5
                    },
                    player2: {
                        character: [{ card: 'pete_games referee', exerted: true }]
                    }
                });
            });

            it('should offer to ink the top card of deck when questing after 2 cards were discarded this turn', function () {
                const { context } = contextRef;

                const initialInkwellSize = context.player1.inkwell.length;
                const initialDeckSize = context.player1.deck.length;

                // Challenge 1: lenny (S:0, W:2) vs pete (S:3) → lenny banished
                context.player1.clickCard(context.lennyToyBinoculars);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);
                expect(context.lennyToyBinoculars).toBeInZone('discard');

                // Challenge 2: agustin (S:2, W:2) vs pete (S:3) → agustin banished
                context.player1.clickCard(context.agustinMadrigalClumsyDad);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);
                expect(context.agustinMadrigalClumsyDad).toBeInZone('discard');

                // Quest with Kida — [Read the Runes] condition met
                context.player1.clickCard(context.kidaDiscoveringTheUnknown);
                context.player1.clickPrompt('Quest');

                // Optional trigger: choose to ink
                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Trigger');

                // Top card goes to inkwell
                expect(context.player1.deck.length).toBe(initialDeckSize - 1);
                expect(context.player1.inkwell.length).toBe(initialInkwellSize + 1);
            });
        });

        describe('[Read the Runes] - no ink prompt when 0 cards were put into discard this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['kida_discovering the unknown'],
                        deck: ['elsa_snow queen'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should not show the ink prompt when no cards were discarded this turn', function () {
                const { context } = contextRef;

                const initialInkwellSize = context.player1.inkwell.length;

                context.player1.clickCard(context.kidaDiscoveringTheUnknown);
                context.player1.clickPrompt('Quest');

                // Condition not met — no optional ink prompt
                expect(context.player1.inkwell.length).toBe(initialInkwellSize);
            });
        });

        describe('[Read the Runes] - can skip the optional ink', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['kida_discovering the unknown', 'lenny_toy binoculars', 'agustin madrigal_clumsy dad'],
                        deck: ['elsa_snow queen'],
                        inkwell: 5
                    },
                    player2: {
                        character: [{ card: 'pete_games referee', exerted: true }]
                    }
                });
            });

            it('should not ink when the optional is passed', function () {
                const { context } = contextRef;

                const initialInkwellSize = context.player1.inkwell.length;

                context.player1.clickCard(context.lennyToyBinoculars);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);

                context.player1.clickCard(context.agustinMadrigalClumsyDad);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);

                context.player1.clickCard(context.kidaDiscoveringTheUnknown);
                context.player1.clickPrompt('Quest');

                context.player1.clickPrompt('Pass');

                expect(context.player1.inkwell.length).toBe(initialInkwellSize);
            });
        });
    });
});
