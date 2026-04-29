describe('Milo Thatch Courageous Explorer', function () {
    integration(function (contextRef) {
        describe('[Fascinating Discovery] - gets +1 lore during your turn if 2+ cards were discarded', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['milo thatch_courageous explorer'],
                        hand: ['hero work', 'card advantage'],
                        inkwell: 10
                    },
                    player2: {}
                });
            });

            it('should have +1 lore value after 2 cards are put into discard this turn', function () {
                const { context } = contextRef;

                // Base L:1
                expect(context.miloThatchCourageousExplorer.getQuestValue()).toBe(1);

                // Play 2 action cards — each goes to discard
                context.player1.clickCard(context.heroWork);
                context.player1.clickPrompt('Play Hero Work');

                context.player1.clickCard(context.cardAdvantage);
                context.player1.clickPrompt('Play Card Advantage');

                // Now 2+ cards in discard — Milo gets +1 L
                expect(context.miloThatchCourageousExplorer.getQuestValue()).toBe(2);
            });

            it('should NOT get +1 lore with only 1 card in discard', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.heroWork);
                context.player1.clickPrompt('Play Hero Work');

                // Only 1 card discarded — condition not met
                expect(context.miloThatchCourageousExplorer.getQuestValue()).toBe(1);
            });
        });

        describe('[Fascinating Discovery] - no buff during opponent\'s turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['milo thatch_courageous explorer'],
                        inkwell: 10
                    },
                    player2: {
                        hand: ['hero work', 'card advantage'],
                        inkwell: 10
                    }
                });
            });

            it('should not get +1 lore during opponent\'s turn even with 2+ discards', function () {
                const { context } = contextRef;

                context.player1.passAction();

                // Player2 discards 2 action cards
                context.player2.clickCard(context.heroWork);
                context.player2.clickPrompt('Play Hero Work');

                context.player2.clickCard(context.cardAdvantage);
                context.player2.clickPrompt('Play Card Advantage');

                // Milo's condition requires "During YOUR turn" — no buff during player2's turn
                expect(context.miloThatchCourageousExplorer.getQuestValue()).toBe(1);
            });
        });

        describe('[Fascinating Discovery] - buff resets each turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['milo thatch_courageous explorer'],
                        hand: ['hero work', 'card advantage'],
                        inkwell: 10
                    },
                    player2: {}
                });
            });

            it('should reset buff at start of next turn when no new discards occur', function () {
                const { context } = contextRef;

                // Discard 2 cards this turn
                context.player1.clickCard(context.heroWork);
                context.player1.clickPrompt('Play Hero Work');

                context.player1.clickCard(context.cardAdvantage);
                context.player1.clickPrompt('Play Card Advantage');

                expect(context.miloThatchCourageousExplorer.getQuestValue()).toBe(2);

                // Next turn — no cards discarded yet, buff should reset
                context.player1.passAction();
                context.player2.passAction();

                expect(context.miloThatchCourageousExplorer.getQuestValue()).toBe(1);
            });
        });
    });
});
