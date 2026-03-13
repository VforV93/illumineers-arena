describe('Nana Canine Caregiver', function() {
    integration(function(contextRef) {
        describe('Nana Canine Caregiver\'s ability [HELPFUL INSTINCTS] When you play this character, you may choose and discard a card to return chosen character with cost 2 or less to their player\'s hand.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['nana_canine caregiver', 'elsa_snow queen'],
                        character: ['doc_bold knight'],  // cost 2 character in play
                        inkwell: 5
                    },
                    player2: {
                        character: ['captain hook_forceful duelist']  // cost 1 character in play
                    }
                });
            });

            it('should return a character with cost 2 or less to hand when a card is discarded as cost', function () {
                const { context } = contextRef;

                expect(context.docBoldKnight).toBeInZone('character');

                context.player1.clickCard(context.nanaCanineCaregiver);
                context.player1.clickPrompt('Play Nana');

                // Optional targeted abilities go straight to target selection with Pass available
                expect(context.player1).toHaveEnabledPromptButton('Pass');
                expect(context.player1).toBeAbleToSelectExactly([context.docBoldKnight, context.captainHookForcefulDuelist]);
                context.player1.clickCard(context.docBoldKnight);

                // Discard a card from hand as cost
                context.player1.clickCard(context.elsaSnowQueen);

                // Doc should be back in player 1's hand
                expect(context.docBoldKnight).toBeInZone('hand');
                expect(context.elsaSnowQueen).toBeInZone('discard');
            });

            it('should allow declining the ability', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.nanaCanineCaregiver);
                context.player1.clickPrompt('Play Nana');

                // Decline the optional ability
                expect(context.player1).toHaveEnabledPromptButton('Pass');
                context.player1.clickPrompt('Pass');

                // Characters should remain in play
                expect(context.docBoldKnight).toBeInZone('character');
            });
        });
    });
});
