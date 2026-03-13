describe('Vladimir - Ceramic Unicorn Fan', function() {
    integration(function(contextRef) {
        describe('Vladimir [HIGH STANDARDS] Whenever this character quests, you may banish chosen item.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['vladimir_ceramic unicorn fan'],
                        inkwell: 5
                    },
                    player2: {
                        item: ['inkrunner']
                    }
                });
            });

            it('should allow banishing an item when Vladimir quests', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.vladimirCeramicUnicornFan);
                context.player1.clickPrompt('Quest');

                // Should offer to banish an item
                expect(context.player1).toBeAbleToSelect(context.inkrunner);
                expect(context.player1).toHaveEnabledPromptButton('Choose nothing');

                context.player1.clickCard(context.inkrunner);

                expect(context.inkrunner).toBeInZone('discard');
            });

            it('should allow declining to banish an item', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.vladimirCeramicUnicornFan);
                context.player1.clickPrompt('Quest');

                expect(context.player1).toHaveEnabledPromptButton('Choose nothing');
                context.player1.clickPrompt('Choose nothing');

                // Item should remain in play
                expect(context.inkrunner).toBeInZone('item');
            });
        });

        describe('Vladimir [HIGH STANDARDS] - no items in play', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['vladimir_ceramic unicorn fan']
                    },
                    player2: {}
                });
            });

            it('should quest without a prompt when no items are in play', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.vladimirCeramicUnicornFan);
                context.player1.clickPrompt('Quest');

                expect(context.vladimirCeramicUnicornFan.exerted).toBeTrue();
            });
        });
    });
});
