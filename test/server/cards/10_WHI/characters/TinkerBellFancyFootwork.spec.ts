describe('Tinker Bell Fancy Footwork', function() {
    integration(function(contextRef) {
        describe('Tinker Bell Fancy Footwork is a character with no special abilities', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['tinker bell_fancy footwork'],
                        inkwell: 10
                    },
                    player2: {
                        character: ['basil_practiced detective']
                    }
                });
            });

            it('should be playable as a normal character', function () {
                const { context } = contextRef;

                // Play Tinker Bell Fancy Footwork
                context.player1.clickCard(context.tinkerBellFancyFootwork);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Tinker Bell',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Tinker Bell');
                expect(context.tinkerBellFancyFootwork).toBeInZone('character');
            });

            it('should be able to be inked', function () {
                const { context } = contextRef;

                // Click on Tinker Bell
                context.player1.clickCard(context.tinkerBellFancyFootwork);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Tinker Bell',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Ink');

                // Should be inked
                expect(context.tinkerBellFancyFootwork).toBeInZone('inkwell');
            });
        });

        describe('Tinker Bell Fancy Footwork is a character with no special abilities', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['tinker bell_fancy footwork']
                    },
                    player2: {
                        character: ['basil_practiced detective']
                    }
                });
            });

            it('should be able to quest', function () {
                const { context } = contextRef;

                // Quest with Tinker Bell
                context.player1.clickCard(context.tinkerBellFancyFootwork);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Quest',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Quest');

                // Should gain lore equal to quest value
                expect(context.player1.lore).toBe(1);
            });
        });
    });
});
