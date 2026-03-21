describe('Vision of the Future', function() {
    integration(function(contextRef) {
        describe('Vision of the Future\'s ability, look at the top 5 cards of your deck. Put one into your hand and the rest on the bottom of your deck in any order.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['vision of the future', 'basil_practiced detective'],
                        deck: ['captain hook_forceful duelist', 'doc_bold knight', 'pete_games referee', 'genie_wish fulfilled', 'elsa_the fifth spirit', 'hades_infernal schemer', 'elsa_spirit of winter', 'belle_accomplished mystic']
                    },
                    player2: {
                        hand: ['fire the cannons!']
                    }
                });
            });

            it('use Vision of the Future to select a card and put it in hand', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.visionOfTheFuture);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Vision of the Future',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Vision of the Future');
                expect(context.player1).toHaveExactDisplayPromptCards({
                    selectable: [context.captainHookForcefulDuelist, context.docBoldKnight, context.peteGamesReferee, context.genieWishFulfilled, context.elsaTheFifthSpirit]
                });
                // expect(context.player1).toHaveEnabledPromptButton('Take nothing'); it's not optional

                context.player1.clickCardInDisplayCardPrompt(context.docBoldKnight);
                context.player1.chooseCardOrder();
                expect(context.player1.hand.length).toBe(2);
                expect([
                    context.captainHookForcefulDuelist,
                    context.peteGamesReferee,
                    context.genieWishFulfilled,
                    context.elsaTheFifthSpirit,
                ]).toAllBeInBottomOfDeck(context.player1, 4);

                expect(context.player1.hand).toEqual([context.basilPracticedDetective, context.docBoldKnight]);
            });
        });
    });
});