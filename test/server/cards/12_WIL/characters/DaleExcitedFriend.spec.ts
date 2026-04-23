describe('Dale Excited Friend', function () {
    integration(function (contextRef) {
        describe('[Look What I Found] - gets +1 lore while Chip is in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['dale_excited friend', 'chip_friend indeed'],
                    },
                    player2: {}
                });
            });

            it('should get +1 lore while a character named Chip is in play', function () {
                const { context } = contextRef;

                // Dale base lore is 1, +1 from Chip in play = 2
                expect(context.daleExcitedFriend.getQuestValue()).toBe(2);
            });
        });

        describe('[Look What I Found] - no bonus without Chip in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['dale_excited friend', 'pete_games referee'],
                    },
                    player2: {}
                });
            });

            it('should NOT get +1 lore when no character named Chip is in play', function () {
                const { context } = contextRef;

                // Dale base lore is 1, no bonus
                expect(context.daleExcitedFriend.getQuestValue()).toBe(1);
            });
        });

        describe('[Look What I Found] - loses bonus when Chip leaves play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['dale_excited friend', { card: 'chip_friend indeed', exerted: true }],
                    },
                    player2: {
                        character: ['gaston_arrogant hunter']
                    }
                });
            });

            it('should lose the +1 lore bonus once Chip is banished', function () {
                const { context } = contextRef;

                // Confirm bonus is active while Chip is in play
                expect(context.daleExcitedFriend.getQuestValue()).toBe(2);

                // Pass to player2 to challenge the exerted Chip
                // Gaston S=4 vs Chip W=3 — enough to banish Chip
                context.player1.passAction();

                context.player2.clickCard(context.gastonArrogantHunter);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.chipFriendIndeed);

                expect(context.chipFriendIndeed).toBeInZone('discard');

                // Dale no longer has Chip in play — bonus drops back to base 1
                expect(context.daleExcitedFriend.getQuestValue()).toBe(1);
            });
        });
    });
});
