describe('Pluto Clever Cluefinder', function() {
    integration(function(contextRef) {
        describe('Pluto Clever Cluefinder\'s ability [ON THE TRAIL] - with Detective character in play', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'pluto_clever cluefinder',
                            'basil_practiced detective'  // Detective subtype
                        ],
                        discard: ['junior woodchuck guidebook', 'inkrunner'],  // item cards in discard
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should return item from discard to hand when a Detective character is in play', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.plutoCleverCluefinder);
                expect(context.player1).toHaveEnabledPromptButton('[ON THE TRAIL] <EXERT> — If you have a Detective character in play, return an item card from your discard to your hand. Otherwise, put it on the top of your deck.');
                context.player1.clickPrompt('[ON THE TRAIL] <EXERT> — If you have a Detective character in play, return an item card from your discard to your hand. Otherwise, put it on the top of your deck.');

                // Both items in discard should be selectable
                expect(context.player1).toBeAbleToSelectExactly([context.juniorWoodchuckGuidebook, context.inkrunner]);
                context.player1.clickCard(context.juniorWoodchuckGuidebook);

                // Item should be in hand
                expect(context.juniorWoodchuckGuidebook).toBeInZone('hand');
                expect(context.player1.hand.length).toBe(initialHandSize + 1);
                expect(context.plutoCleverCluefinder.exerted).toBeTrue();
            });
        });

        describe('Pluto Clever Cluefinder\'s ability [ON THE TRAIL] - without Detective character in play', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['pluto_clever cluefinder'],
                        discard: ['junior woodchuck guidebook'],  // item in discard
                        deck: ['elsa_snow queen', 'doc_bold knight'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should put item on top of deck when no Detective character is in play', function () {
                const { context } = contextRef;

                const initialDeckSize = context.player1.deck.length;
                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.plutoCleverCluefinder);
                context.player1.clickPrompt('[ON THE TRAIL] <EXERT> — If you have a Detective character in play, return an item card from your discard to your hand. Otherwise, put it on the top of your deck.');

                context.player1.clickCard(context.juniorWoodchuckGuidebook);

                // Item should be on top of deck, not in hand
                expect(context.juniorWoodchuckGuidebook).toBeInZone('deck');
                expect(context.player1.deck.length).toBe(initialDeckSize + 1);
                expect(context.player1.hand.length).toBe(initialHandSize);
                expect(context.player1.deck[0]).toBe(context.juniorWoodchuckGuidebook);
            });
        });
    });
});
