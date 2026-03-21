describe('Dig a Little Deeper', function() {
    integration(function(contextRef) {
        describe('Dig a Little Deeper\'s ability, look at the top 7 cards of your deck. Put 2 into your hand and the rest on the bottom of your deck in any order.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['dig a little deeper', 'basil_practiced detective'],
                        deck: ['captain hook_forceful duelist', 'doc_bold knight', 'pete_games referee', 'genie_wish fulfilled', 'elsa_the fifth spirit', 'belle_accomplished mystic', 'hades_infernal schemer', 'elsa_spirit of winter']
                    },
                    player2: {
                        hand: ['fire the cannons!']
                    }
                });
            });

            it('use Dig a Little Deeper to select 2 cards and put them in hand', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.digALittleDeeper);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Dig a Little Deeper',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Dig a Little Deeper');
                expect(context.player1).toHaveExactDisplayPromptCards({
                    selectable: [context.captainHookForcefulDuelist, context.docBoldKnight, context.peteGamesReferee, context.genieWishFulfilled, context.elsaTheFifthSpirit, context.belleAccomplishedMystic, context.hadesInfernalSchemer]
                });

                context.player1.clickCardInDisplayCardPrompt(context.genieWishFulfilled);
                context.player1.clickCardInDisplayCardPrompt(context.belleAccomplishedMystic);
                expect(context.player1).toHaveEnabledPromptButton('Done');
                context.player1.clickPrompt('Done');
                context.player1.chooseCardOrder();
                expect(context.player1.hand.length).toBe(3);
                expect([
                    context.captainHookForcefulDuelist,
                    context.docBoldKnight,
                    context.peteGamesReferee,
                    context.elsaTheFifthSpirit,
                    context.hadesInfernalSchemer,
                ]).toAllBeInBottomOfDeck(context.player1, 5);

                expect(context.player1.hand).toEqual([context.basilPracticedDetective, context.genieWishFulfilled, context.belleAccomplishedMystic]);
            });
        });
    });
});