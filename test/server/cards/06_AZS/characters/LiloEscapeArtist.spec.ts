describe('Lilo Escape Artist', function() {
    integration(function(contextRef) {
        describe('Lilo Escape Artist\'s ability, At the start of your turn, if this card is in your discard, you may play her and she enters play exerted', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['elsa_snow queen'],
                        discard: ['lilo_escape artist']
                    },
                    player2: {
                        character: ['basil_practiced detective']
                    }
                });
            });

            it('should trigger at the start of player\'s turn when in discard and play Lilo exerted', function () {
                const { context } = contextRef;

                // Verify Lilo starts in discard
                expect(context.liloEscapeArtist).toBeInZone('discard');

                // Pass to player 2
                context.player1.passAction();
                context.player2.passAction();

                // At the start of player1's turn, Lilo's ability should trigger
                expect(context.player1).toHaveExactPromptButtons([
                    'Trigger',
                    'Pass'
                ]);

                context.player1.clickPrompt('Trigger');

                // Lilo should be in play and exerted
                expect(context.liloEscapeArtist).toBeInZone('character');
                expect(context.liloEscapeArtist.exerted).toBe(true);
            });

            it('should allow player to decline using the ability', function () {
                const { context } = contextRef;

                // Verify Lilo starts in discard
                expect(context.liloEscapeArtist).toBeInZone('discard');

                // Pass to player 2
                context.player1.passAction();
                context.player2.passAction();

                // At the start of player1's turn, Lilo's ability should trigger
                expect(context.player1).toHaveExactPromptButtons([
                    'Trigger',
                    'Pass'
                ]);

                context.player1.clickPrompt('Pass');

                // Lilo should still be in discard
                expect(context.liloEscapeArtist).toBeInZone('discard');
            });
        });

        describe('Lilo Escape Artist\'s ability should not trigger when not in discard', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['elsa_snow queen'],
                        hand: ['lilo_escape artist']
                    },
                    player2: {
                        character: ['basil_practiced detective']
                    }
                });
            });

            it('should not trigger when Lilo is in hand', function () {
                const { context } = contextRef;

                // Verify Lilo is in hand
                expect(context.liloEscapeArtist).toBeInZone('hand');

                // Pass to player 2
                context.player1.passAction();
                context.player2.passAction();

                // At the start of player1's turn, should not have a trigger prompt for Lilo's ability
                expect(context.player1).toBeActivePlayer();
                // Player should be in action phase, not prompted to trigger Lilo's ability
                expect(context.player1).not.toHaveEnabledPromptButtons([
                    'Trigger'
                ]);
            });
        });

        describe('Lilo Escape Artist played normally from hand', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['elsa_snow queen'],
                        hand: ['lilo_escape artist']
                    },
                    player2: {
                        character: ['basil_practiced detective']
                    }
                });
            });

            it('should be able to play Lilo normally from hand and enter ready (not exerted)', function () {
                const { context } = contextRef;

                // Play Lilo from hand
                context.player1.clickCard(context.liloEscapeArtist);
                expect(context.player1).toHaveExactPromptButtons([
                    'Play Lilo',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Lilo');

                // Lilo should be in play and ready (not exerted when played normally)
                expect(context.liloEscapeArtist).toBeInZone('character');
                expect(context.liloEscapeArtist.exerted).toBe(false);
            });
        });
    });
});

