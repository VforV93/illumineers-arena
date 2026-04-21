describe('Chip Team Player', function () {
    integration(function (contextRef) {
        describe('[Ranger Resourcefulness] - draws a card if another character with 4+ W is in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['chip_team player'],
                        // dale_mischievous ranger has W=4, meeting the 4+ W condition
                        character: ['dale_mischievous ranger'],
                        inkwell: 6
                    },
                    player2: {}
                });
            });

            it('should offer to draw a card when a character with 4+ W is in play', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.chipTeamPlayer);
                context.player1.clickPrompt('Play Chip');

                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Trigger');

                expect(context.player1.hand.length).toBe(initialHandSize - 1 + 1);
            });
        });

        describe('[Ranger Resourcefulness] - no draw when no character with 4+ W is in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['chip_team player'],
                        character: ['pete_games referee'],
                        inkwell: 6
                    },
                    player2: {}
                });
            });

            it('should not offer a draw when no character with 4+ W is in play', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.chipTeamPlayer);
                context.player1.clickPrompt('Play Chip');

                expect(context.player1.hand.length).toBe(initialHandSize - 1);
            });
        });

        describe('[Ranger Resourcefulness] - can pass the optional draw', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['chip_team player'],
                        // dale_mischievous ranger has W=4, condition is met but player will pass
                        character: ['dale_mischievous ranger'],
                        inkwell: 6
                    },
                    player2: {}
                });
            });

            it('should not draw when the optional is passed', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.chipTeamPlayer);
                context.player1.clickPrompt('Play Chip');

                context.player1.clickPrompt('Pass');

                expect(context.player1.hand.length).toBe(initialHandSize - 1);
            });
        });
    });
});
