describe('Performance Review', function() {
    integration(function(contextRef) {
        describe('Performance Review - exert a ready character to draw cards equal to their lore value', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['performance review'],
                        character: [
                            'elsa_snow queen',      // lore 2
                            'doc_bold knight'        // lore 1
                        ],
                        deck: ['stitch_carefree surfer', 'basil_practiced detective', 'pete_games referee'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['captain hook_forceful duelist']  // opponent's character - not selectable
                    }
                });
            });

            it('should exert chosen character and draw cards equal to their lore value', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;
                const initialDeckSize = context.player1.deck.length;
                const elsaLore = context.elsaSnowQueen.getQuestValue();

                expect(context.elsaSnowQueen.exerted).toBeFalse();

                context.player1.clickCard(context.performanceReview);
                context.player1.clickPrompt('Play Performance Review');

                // Only own ready characters should be selectable
                expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen, context.docBoldKnight]);
                expect(context.player1).toBeAbleToSelectNoneOf([context.captainHookForcefulDuelist]);

                context.player1.clickCard(context.elsaSnowQueen);

                // Elsa should be exerted
                expect(context.elsaSnowQueen.exerted).toBeTrue();

                // Cards equal to Elsa's lore should be drawn
                // Hand: -1 (played Performance Review) + elsaLore (drawn) = initialHandSize - 1 + elsaLore
                expect(context.player1.hand.length).toBe(initialHandSize - 1 + elsaLore);
                expect(context.player1.deck.length).toBe(initialDeckSize - elsaLore);
            });

            it('should not target exerted characters', function () {
                const { context } = contextRef;

                // Elsa quests to become exerted
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Quest');

                context.player1.clickCard(context.performanceReview);
                context.player1.clickPrompt('Play Performance Review');

                // Only Doc (ready) should be selectable, not Elsa (exerted)
                expect(context.player1).toBeAbleToSelectExactly([context.docBoldKnight]);
                expect(context.player1).toBeAbleToSelectNoneOf([context.elsaSnowQueen]);
            });
        });
    });
});
