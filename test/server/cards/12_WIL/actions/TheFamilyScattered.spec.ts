describe('The Family Scattered', function () {
    integration(function (contextRef) {
        // =====================================================================
        // Opponent chooses 3 characters: one to hand, one to bottom of deck, one to top
        // =====================================================================
        describe('opponent chooses one character to hand, one to bottom of deck, one to top of deck', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['the family scattered'],
                        inkwell: 8,
                    },
                    player2: {
                        character: ['elsa_snow queen', 'doc_bold knight', 'pete_games referee'],
                    },
                });
            });

            it('should return one character to hand, put one on bottom of deck, and one on top of deck', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.theFamilyScattered);
                context.player1.clickPrompt('Play The Family Scattered');

                // Step 1: opponent chooses a character to return to hand
                expect(context.player2).toBeAbleToSelect(context.elsaSnowQueen);
                expect(context.player2).toBeAbleToSelect(context.docBoldKnight);
                expect(context.player2).toBeAbleToSelect(context.peteGamesReferee);
                context.player2.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen).toBeInZone('hand');

                // Step 2: opponent chooses a character to put on the bottom of their deck
                expect(context.player2).toBeAbleToSelect(context.docBoldKnight);
                expect(context.player2).toBeAbleToSelect(context.peteGamesReferee);
                context.player2.clickCard(context.docBoldKnight);

                expect(context.docBoldKnight).toBeInZone('deck');

                // Step 3: opponent chooses a character to put on the top of their deck
                context.player2.clickCard(context.peteGamesReferee);

                expect(context.peteGamesReferee).toBeInZone('deck');

                // Pete is on top of the deck (index 0), Doc is on the bottom
                expect(context.player2.deck[0]).toBe(context.peteGamesReferee);
                expect(context.player2.deck[context.player2.deck.length - 1]).toBe(context.docBoldKnight);

                expect(context.theFamilyScattered).toBeInZone('discard');
            });

            it('should not allow player1 to make the selections for the opponent', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.theFamilyScattered);
                context.player1.clickPrompt('Play The Family Scattered');

                // It is player2 who must select — player1 cannot select
                expect(context.player1).not.toBeAbleToSelect(context.elsaSnowQueen);
            });
        });
    });
});
