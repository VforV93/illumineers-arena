describe('Gizmoduck Duckburg Defender', function () {
    integration(function (contextRef) {
        describe('[Fail-Safe] - opponent cannot play actions with cost 4+ when Gizmoduck controller has empty hand', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['gizmoduck_duckburg defender'],
                        hand: []
                    },
                    player2: {
                        hand: ['avalanche'],
                        inkwell: 10
                    }
                });
            });

            it('should prevent the opponent from playing an action with cost 4+ when controller has empty hand', function () {
                const { context } = contextRef;

                context.player1.passAction();

                // Avalanche is not selectable — play is blocked and it's not ink-convertible
                expect(context.player2).not.toBeAbleToSelect(context.avalanche);
            });
        });

        describe('[Fail-Safe] - opponent CAN play actions with cost 3 or less even with Gizmoduck controller empty hand', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['gizmoduck_duckburg defender'],
                        hand: []
                    },
                    player2: {
                        hand: ['healing touch'],
                        inkwell: 5
                    }
                });
            });

            it('should allow the opponent to play an action with cost 3 when controller has empty hand', function () {
                const { context } = contextRef;

                // Pass to player2's turn
                context.player1.passAction();

                // Player2 tries to play Healing Touch (cost 3)
                context.player2.clickCard(context.healingTouch);

                // Play should be available — cost 3 is below the restriction threshold
                expect(context.player2).toHaveEnabledPromptButton('Play Healing Touch');
            });
        });

        describe('[Fail-Safe] - opponent CAN play actions with cost 4+ when Gizmoduck controller has cards in hand', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['gizmoduck_duckburg defender'],
                        hand: ['pete_games referee']
                    },
                    player2: {
                        hand: ['avalanche'],
                        inkwell: 10
                    }
                });
            });

            it('should allow the opponent to play an action with cost 4+ when controller has cards in hand', function () {
                const { context } = contextRef;

                // Player1 has a card in hand — Fail-Safe condition is NOT met
                context.player1.passAction();

                // Player2 tries to play Avalanche (cost 4)
                context.player2.clickCard(context.avalanche);

                // Play should be available since Gizmoduck's controller has cards in hand
                expect(context.player2).toHaveEnabledPromptButton('Play Avalanche');
            });
        });
    });
});
