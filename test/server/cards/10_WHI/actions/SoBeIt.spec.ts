describe('So Be It!', function() {
    integration(function(contextRef) {
        describe('So Be It! - each of your characters gets +1 strength this turn. You may banish chosen item.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['so be it!'],
                        character: ['elsa_snow queen', 'doc_bold knight'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['captain hook_forceful duelist'],
                        item: ['inkrunner']  // item to banish
                    }
                });
            });

            it('should give +1 strength to all friendly characters and optionally banish an item', function () {
                const { context } = contextRef;

                const elsaStrengthBefore = context.elsaSnowQueen.getStrength();
                const docStrengthBefore = context.docBoldKnight.getStrength();
                const hookStrengthBefore = context.captainHookForcefulDuelist.getStrength();

                context.player1.clickCard(context.soBeIt);
                context.player1.clickPrompt('Play So Be It!');

                // Friendly characters should have +1 strength
                expect(context.elsaSnowQueen.getStrength()).toBe(elsaStrengthBefore + 1);
                expect(context.docBoldKnight.getStrength()).toBe(docStrengthBefore + 1);
                // Opponent's character should be unaffected
                expect(context.captainHookForcefulDuelist.getStrength()).toBe(hookStrengthBefore);

                // Should prompt to optionally banish an item
                expect(context.player1).toBeAbleToSelect(context.inkrunner);
                expect(context.player1).toHaveEnabledPromptButton('Choose nothing');

                context.player1.clickCard(context.inkrunner);

                expect(context.inkrunner).toBeInZone('discard');
            });

            it('should allow declining to banish an item', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.soBeIt);
                context.player1.clickPrompt('Play So Be It!');

                // Decline banishing
                expect(context.player1).toHaveEnabledPromptButton('Choose nothing');
                context.player1.clickPrompt('Choose nothing');

                // Item should remain
                expect(context.inkrunner).toBeInZone('item');
            });

            it('should have strength bonus expire after the turn', function () {
                const { context } = contextRef;

                const elsaStrengthBefore = context.elsaSnowQueen.getStrength();

                context.player1.clickCard(context.soBeIt);
                context.player1.clickPrompt('Play So Be It!');
                context.player1.clickPrompt('Choose nothing');

                expect(context.elsaSnowQueen.getStrength()).toBe(elsaStrengthBefore + 1);

                context.player1.passAction();

                // Strength bonus should expire after the turn
                expect(context.elsaSnowQueen.getStrength()).toBe(elsaStrengthBefore);
            });
        });
    });
});
