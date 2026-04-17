describe('Bouncing Ducky Sid\'s Toy', function () {
    integration(function (contextRef) {
        // =====================================================================
        // [Rejected Toys] — cost reduced by 1 per Toy character in discard
        // =====================================================================
        describe('[Rejected Toys] - cost reduced by 2 with 2 Toy characters in discard', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['bouncing ducky_sid\'s toy'],
                        discard: ['woody_leader of the toys', 'lenny_toy binoculars'],
                        inkwell: 4
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should cost 4 ink when 2 Toy characters are in discard (base 6 - 2 discount)', function () {
                const { context } = contextRef;

                // 4 ink available, base cost 6 but 2 Toy chars in discard means -2 discount = 4 actual cost
                context.player1.clickCard(context.bouncingDuckySidsToy);
                context.player1.clickPrompt('Play Bouncing Ducky');

                expect(context.bouncingDuckySidsToy).toBeInZone('character');
                expect(context.player1.exertedInkCount).toBe(4);
            });
        });

        describe('[Rejected Toys] - full cost when no Toy characters are in discard', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['bouncing ducky_sid\'s toy'],
                        discard: ['pete_games referee', 'elsa_snow queen'],
                        inkwell: 6
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should cost 6 ink when no Toy characters are in discard', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.bouncingDuckySidsToy);
                context.player1.clickPrompt('Play Bouncing Ducky');

                expect(context.bouncingDuckySidsToy).toBeInZone('character');
                expect(context.player1.exertedInkCount).toBe(6);
            });
        });

        // =====================================================================
        // [Repurposed] — Toy chars from discard go to bottom of deck when played
        // =====================================================================
        describe('[Repurposed] - Toy characters from discard move to deck when Bouncing Ducky is played', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['bouncing ducky_sid\'s toy'],
                        discard: ['woody_leader of the toys', 'lenny_toy binoculars', 'pete_games referee'],
                        deck: ['elsa_snow queen'],
                        inkwell: 4
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should move Woody and Lenny (Toys) to deck but leave Pete (non-Toy) in discard', function () {
                const { context } = contextRef;

                const initialDeckCount = context.player1.deck.length;

                context.player1.clickCard(context.bouncingDuckySidsToy);
                context.player1.clickPrompt('Play Bouncing Ducky');

                // Ordering prompt appears for the 2 Toy characters
                context.player1.chooseCardOrder();

                // Toy characters (Woody and Lenny) should now be in the deck
                expect(context.woodyLeaderOfTheToys).toBeInZone('deck');
                expect(context.lennyToyBinoculars).toBeInZone('deck');

                // Non-Toy character (Pete) should remain in discard
                expect(context.peteGamesReferee).toBeInZone('discard');

                // Deck gained both Toy cards
                expect(context.player1.deck.length).toBe(initialDeckCount + 2);

                // Bouncing Ducky is now in play
                expect(context.bouncingDuckySidsToy).toBeInZone('character');
            });
        });
    });
});
