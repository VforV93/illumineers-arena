describe('Donald Duck - Perfect Gentleman', function() {
    integration(function(contextRef) {
        describe('Donald Duck\'s Shift 3 keyword', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['donald duck_perfect gentleman'],
                        character: ['donald duck_boisterous fowl'],
                        inkwell: 3
                    }
                });
            });

            it('should be able to shift onto another Donald Duck character for 3 ink', function () {
                const { context } = contextRef;

                expect(context.donaldDuckPerfectGentleman).toBeInZone('hand');
                expect(context.donaldDuckBoisterousFowl).toBeInZone('character');

                context.player1.clickCard(context.donaldDuckPerfectGentleman);
                expect(context.player1).toHaveEnabledPromptButton('Play Donald Duck with Shift');
                context.player1.clickPrompt('Play Donald Duck with Shift');

                expect(context.player1).toBeAbleToSelectExactly([context.donaldDuckBoisterousFowl]);
                context.player1.clickCard(context.donaldDuckBoisterousFowl);

                expect(context.donaldDuckPerfectGentleman).toBeInZone('character');
                expect(context.donaldDuckBoisterousFowl).toBeInZone('shift');
            });
        });

        describe('Donald Duck\'s [ALLOW ME] ability', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['donald duck_perfect gentleman']
                    },
                    player2: {
                        hand: ['stitch_carefree surfer']
                    }
                });
            });

            it('should trigger at the start of owner\'s turn and allow both players to draw', function () {
                const { context } = contextRef;

                // Pass to next turn to trigger start of turn
                context.player1.passAction();
                context.player2.passAction();

                // Both players draw in draw phase, then ability triggers
                // Track hand count just before the ability resolves
                const p1BeforeAbility = context.player1.hand.length;
                const p2BeforeAbility = context.player2.hand.length;

                // Player 1 should be prompted to draw
                expect(context.player1).toHaveEnabledPromptButton('Trigger');
                expect(context.player1).toHaveEnabledPromptButton('Pass');
                context.player1.clickPrompt('Trigger');

                // After player 1 triggers, they should have 1 more card
                expect(context.player1.hand.length).toBe(p1BeforeAbility + 1);

                // Player 2 should be prompted to draw
                expect(context.player2).toHaveEnabledPromptButton('Trigger');
                expect(context.player2).toHaveEnabledPromptButton('Pass');
                context.player2.clickPrompt('Trigger');

                // After player 2 triggers, they should have 1 more card
                expect(context.player2.hand.length).toBe(p2BeforeAbility + 1);
            });

            it('should allow owner to draw and opponent to decline', function () {
                const { context } = contextRef;

                // Pass to next turn
                context.player1.passAction();
                context.player2.passAction();

                const p1Before = context.player1.hand.length;
                const p2Before = context.player2.hand.length;

                // Player 1 chooses to draw
                context.player1.clickPrompt('Trigger');

                // Player 1 should have drawn
                expect(context.player1.hand.length).toBe(p1Before + 1);

                // Player 2 passes
                const p2BeforeDecision = context.player2.hand.length;
                context.player2.clickPrompt('Pass');

                // Player 2 should not have drawn
                expect(context.player2.hand.length).toBe(p2BeforeDecision);
            });

            it('should allow owner to decline and opponent to draw', function () {
                const { context } = contextRef;

                // Pass to next turn
                context.player1.passAction();
                context.player2.passAction();

                const p1Before = context.player1.hand.length;
                const p2Before = context.player2.hand.length;

                // Player 1 passes
                context.player1.clickPrompt('Pass');

                // Player 1 should not have drawn
                expect(context.player1.hand.length).toBe(p1Before);

                // Player 2 chooses to draw
                context.player2.clickPrompt('Trigger');

                // Player 2 should have drawn
                expect(context.player2.hand.length).toBe(p2Before + 1);
            });

            it('should allow both players to decline drawing', function () {
                const { context } = contextRef;

                // Pass to next turn
                context.player1.passAction();
                context.player2.passAction();

                const p1Before = context.player1.hand.length;
                const p2Before = context.player2.hand.length;

                // Both players pass
                context.player1.clickPrompt('Pass');
                expect(context.player1.hand.length).toBe(p1Before);

                context.player2.clickPrompt('Pass');
                expect(context.player2.hand.length).toBe(p2Before);
            });
        });

        describe('Donald Duck\'s [ALLOW ME] ability - should not trigger on opponent\'s turn', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['donald duck_perfect gentleman']
                    },
                    player2: {
                        hand: ['stitch_carefree surfer']
                    }
                });
            });

            it('should not trigger when it\'s the opponent\'s turn', function () {
                const { context } = contextRef;

                // First, let's complete player 1's action phase and move to player 2's turn
                context.player1.passAction();

                // Player 2 takes their turn - no ability should trigger
                // If Donald Duck's ability were to trigger incorrectly on player 2's turn,
                // there would be a prompt. Instead, player 2 should have normal action options.
                expect(context.player1).not.toHaveEnabledPromptButton('Trigger');
                expect(context.player2).not.toHaveEnabledPromptButton('Trigger');
                expect(context.player2).toHaveEnabledPromptButton('Pass');
                context.player2.passAction();

                // Now we're back to player 1's turn and the ability should trigger
                expect(context.player1).toHaveEnabledPromptButton('Trigger');
            });
        });
    });
});
