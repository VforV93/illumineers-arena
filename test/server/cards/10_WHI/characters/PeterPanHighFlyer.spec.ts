describe('Peter Pan High Flyer', function() {
    integration(function(contextRef) {
        describe('Peter Pan High Flyer is a character with no special abilities', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['peter pan_high flyer'],
                        inkwell: 10
                    },
                    player2: {
                        character: ['basil_practiced detective']
                    }
                });
            });

            it('should be playable as a normal character', function () {
                const { context } = contextRef;

                // Play Peter Pan High Flyer
                context.player1.clickCard(context.peterPanHighFlyer);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Peter Pan',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Peter Pan');
                expect(context.peterPanHighFlyer).toBeInZone('character');
            });

            it('should be able to be inked', function () {
                const { context } = contextRef;

                // Click on Peter Pan
                context.player1.clickCard(context.peterPanHighFlyer);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Peter Pan',
                    'Ink',
                    'Cancel'
                ]);

                // Ink Peter Pan
                context.player1.clickPrompt('Ink');
                expect(context.peterPanHighFlyer).toBeInZone('inkwell');
            });
        });

        describe('Peter Pan High Flyer basic gameplay', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['peter pan_high flyer']
                    },
                    player2: {
                        character: ['basil_practiced detective']
                    }
                });
            });

            it('should be able to quest', function () {
                const { context } = contextRef;

                const initialLore = context.player1.lore;

                // Quest with Peter Pan
                context.player1.clickCard(context.peterPanHighFlyer);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Quest',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Quest');

                // Should gain lore equal to quest value (Peter Pan has 2 lore)
                expect(context.player1.lore).toBe(initialLore + 2);
                expect(context.peterPanHighFlyer.exerted).toBe(true);
            });

            it('should have the Evasive keyword', function () {
                const { context } = contextRef;

                // Peter Pan should have Evasive keyword
                expect(context.peterPanHighFlyer.hasSomeKeyword('evasive')).toBeTrue();
            });
        });
    });
});

