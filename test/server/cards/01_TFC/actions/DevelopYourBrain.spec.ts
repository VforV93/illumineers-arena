describe('Develop Your Brain', function() {
    integration(function(contextRef) {
        describe('Develop Your Brain\'s ability, look at the top 2 cards of your deck. Put one into your hand and the other on the bottom of the deck.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['develop your brain', 'basil_practiced detective'],
                        deck: ['captain hook_forceful duelist', 'doc_bold knight', 'pete_games referee', 'genie_wish fulfilled', 'elsa_the fifth spirit']
                    },
                    player2: {
                        hand: ['fire the cannons!']
                    }
                });
            });

            it('use Develop Your Brain to select a card and put it in hand', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.developYourBrain);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Develop Your Brain',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Develop Your Brain');
                expect(context.player1).toHaveExactDisplayPromptCards({
                    selectable: [context.captainHookForcefulDuelist, context.docBoldKnight]
                });

                context.player1.clickCardInDisplayCardPrompt(context.docBoldKnight);
                expect(context.player1.hand.length).toBe(2);
                expect(context.captainHookForcefulDuelist).toBeInBottomOfDeck(context.player1, 1);

                expect(context.player1.hand).toEqual([context.basilPracticedDetective, context.docBoldKnight]);
            });

            it('should put the non-selected card on bottom of deck', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.developYourBrain);
                context.player1.clickPrompt('Play Develop Your Brain');

                // Select Captain Hook
                context.player1.clickCardInDisplayCardPrompt(context.captainHookForcefulDuelist);

                expect(context.player1.hand).toEqual([context.basilPracticedDetective, context.captainHookForcefulDuelist]);
                expect(context.docBoldKnight).toBeInBottomOfDeck(context.player1, 1);
            });
        });

        describe('when deck has only 1 card', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['develop your brain'],
                        deck: ['captain hook_forceful duelist']
                    },
                    player2: {
                        hand: ['fire the cannons!']
                    }
                });
            });

            it('should show only the available card', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.developYourBrain);
                context.player1.clickPrompt('Play Develop Your Brain');
                expect(context.player1).toHaveExactDisplayPromptCards({
                    selectable: [context.captainHookForcefulDuelist]
                });

                context.player1.clickCardInDisplayCardPrompt(context.captainHookForcefulDuelist);
                expect(context.player1.hand).toEqual([context.captainHookForcefulDuelist]);
            });
        });
    });
});
