describe('Diablo Watchful Raven', function() {
    integration(function(contextRef) {
        describe('Diablo Watchful Raven is a character with no special abilities', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['diablo_watchful raven'],
                        inkwell: 10
                    },
                    player2: {
                        character: ['basil_practiced detective']
                    }
                });
            });

            it('should be playable as a normal character', function () {
                const { context } = contextRef;

                // Play Diablo Watchful Raven
                context.player1.clickCard(context.diabloWatchfulRaven);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Diablo',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Diablo');
                expect(context.diabloWatchfulRaven).toBeInZone('character');
            });

            it('should not be able to be inked', function () {
                const { context } = contextRef;

                // Click on Diablo
                context.player1.clickCard(context.diabloWatchfulRaven);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Diablo',
                    'Cancel'
                ]);

                expect(context.player1).not.toHaveEnabledPromptButton('Ink');
            });
        });

        describe('Diablo Watchful Raven is a character with no special abilities', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['diablo_watchful raven']
                    },
                    player2: {
                        character: ['basil_practiced detective']
                    }
                });
            });

            it('should be able to quest', function () {
                const { context } = contextRef;

                // Quest with Diablo
                context.player1.clickCard(context.diabloWatchfulRaven);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Quest',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Quest');

                // Should gain lore equal to quest value
                expect(context.player1.lore).toBe(2);
            });
        });
    });
});
