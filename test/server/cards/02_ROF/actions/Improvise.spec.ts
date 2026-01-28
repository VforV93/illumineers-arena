describe('Improvise', function() {
    integration(function(contextRef) {
        describe('Improvise\'s ability, chosen character gets +1 this turn and draw a card', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['improvise'],
                        character: ['pete_games referee'],
                        deck: ['elsa_snow queen', 'doc_bold knight'],
                        inkwell: 1
                    },
                    player2: {
                        character: ['captain hook_forceful duelist']
                    }
                });
            });

            it('should give chosen character +1 strength this turn and draw a card', function () {
                const { context } = contextRef;

                const pete = context.peteGamesReferee;
                const initialStrength = pete.getStrength();
                const initialHandSize = context.player1.hand.length;

                // Play Improvise
                context.player1.clickCard(context.improvise);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Improvise',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Improvise');

                // Choose order of effects - draw card first
                context.player1.clickPrompt('Draw a card');

                // Then choose to give +1 strength
                context.player1.clickPrompt('Give +1 <STRENGTH>');

                // Should prompt to select a character
                expect(context.player1).toBeAbleToSelectExactly([pete, context.captainHookForcefulDuelist]);
                context.player1.clickCard(pete);

                // Pete should have +1 strength
                expect(pete.getStrength()).toBe(initialStrength + 1);

                // Player should have drawn a card
                expect(context.player1.hand.length).toBe(initialHandSize);
                expect(context.improvise).toBeInZone('discard');
            });

            it('should only give +1 strength for this turn', function () {
                const { context } = contextRef;

                const pete = context.peteGamesReferee;
                const initialStrength = pete.getStrength();

                // Play Improvise
                context.player1.clickCard(context.improvise);
                context.player1.clickPrompt('Play Improvise');

                // Choose order of effects - give strength first
                context.player1.clickPrompt('Give +1 <STRENGTH>');

                // Select pete
                context.player1.clickCard(pete);

                // Complete the draw card effect
                context.player1.clickPrompt('Draw a card');

                // Pete should have +1 strength during this turn
                expect(pete.getStrength()).toBe(initialStrength + 1);

                // Move to next turn
                context.player1.passAction();

                // After the turn ends, the buff should be gone
                expect(pete.getStrength()).toBe(initialStrength);
            });

            it('should be able to target opponent\'s character', function () {
                const { context } = contextRef;

                const opponentCard = context.captainHookForcefulDuelist;
                const initialStrength = opponentCard.getStrength();

                // Play Improvise
                context.player1.clickCard(context.improvise);
                context.player1.clickPrompt('Play Improvise');

                // Choose order of effects - draw card first
                context.player1.clickPrompt('Draw a card');

                // Choose order of effects - give strength first
                context.player1.clickPrompt('Give +1 <STRENGTH>');

                // Should be able to select opponent's character (draw happens automatically)
                context.player1.clickCard(opponentCard);

                // Opponent's character should have +1 strength
                expect(opponentCard.getStrength()).toBe(initialStrength + 1);

                // Move to next turn
                context.player1.passAction();

                // After the turn ends, the buff should be gone
                expect(opponentCard.getStrength()).toBe(initialStrength);
            });
        });
    });
});
