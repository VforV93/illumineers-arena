describe('Donald Duck Distracted Traveler', function () {
    integration(function (contextRef) {
        describe('[Burning Curiosity] - opponent discards when another character was played this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['donald duck_distracted traveler'],
                        hand: ['doc_bold knight'],
                        inkwell: 5
                    },
                    player2: {
                        hand: ['elsa_snow queen', 'pete_games referee']
                    }
                });
            });

            it('should force the opponent to choose and discard a card when another character was played this turn', function () {
                const { context } = contextRef;

                const initialP2HandSize = context.player2.hand.length;

                // Player1 plays Doc (cost 2) — this counts as "another character played this turn"
                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickPrompt('Play Doc');
                context.player1.clickPrompt('Pass'); // dismiss [DRASTIC MEASURES] optional ability

                expect(context.docBoldKnight).toBeInZone('character');

                // Donald quests — Burning Curiosity condition is met
                context.player1.clickCard(context.donaldDuckDistractedTraveler);
                context.player1.clickPrompt('Quest');

                // Player2 should be prompted to choose and discard a card
                expect(context.player2).toHavePrompt('Choose a card to discard for Donald Duck Distracted Traveler\'s effect');
                expect(context.player2).toBeAbleToSelectAllOf([context.elsaSnowQueen, context.peteGamesReferee]);

                // Player2 discards Elsa
                context.player2.clickCard(context.elsaSnowQueen);

                // Elsa should be in discard, player2 hand decreased by 1
                expect(context.elsaSnowQueen).toBeInZone('discard');
                expect(context.player2.hand.length).toBe(initialP2HandSize - 1);
            });
        });

        describe('[Burning Curiosity] - no discard when no other character was played this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['donald duck_distracted traveler'],
                        hand: [],
                        inkwell: 0
                    },
                    player2: {
                        hand: ['elsa_snow queen']
                    }
                });
            });

            it('should not trigger when no other character was played this turn', function () {
                const { context } = contextRef;

                const initialP2HandSize = context.player2.hand.length;

                // Donald quests — no other character was played this turn
                context.player1.clickCard(context.donaldDuckDistractedTraveler);
                context.player1.clickPrompt('Quest');

                // Ability should not fire — player2 is not prompted to discard
                expect(context.player2).not.toHavePrompt('Choose a card to discard for Donald Duck Distracted Traveler\'s effect');
                expect(context.player2.hand.length).toBe(initialP2HandSize);
            });
        });

        describe('[Burning Curiosity] - only counts characters, not Donald himself', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['donald duck_distracted traveler'],
                        hand: ['elsa_snow queen'],
                        inkwell: 3
                    },
                    player2: {
                        hand: ['pete_games referee']
                    }
                });
            });

            it('should trigger when a different character (not Donald) was played this turn', function () {
                const { context } = contextRef;

                const initialP2HandSize = context.player2.hand.length;

                // Player1 plays Elsa (cost 3, a character different from Donald)
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Play Elsa');

                expect(context.elsaSnowQueen).toBeInZone('character');

                // Donald quests — Elsa was played this turn, condition met
                context.player1.clickCard(context.donaldDuckDistractedTraveler);
                context.player1.clickPrompt('Quest');

                // Player2 should be prompted to discard
                expect(context.player2).toHavePrompt('Choose a card to discard for Donald Duck Distracted Traveler\'s effect');

                context.player2.clickCard(context.peteGamesReferee);

                expect(context.peteGamesReferee).toBeInZone('discard');
                expect(context.player2.hand.length).toBe(initialP2HandSize - 1);
            });
        });
    });
});
