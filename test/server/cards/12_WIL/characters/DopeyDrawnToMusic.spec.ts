describe('Dopey Drawn to Music', function () {
    integration(function (contextRef) {
        describe('[Tongue-Tied] - cannot be used as a singer to sing songs', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['dopey_drawn to music'],
                        hand: ['hakuna matata'],
                        inkwell: 0
                    },
                    player2: {}
                });
            });

            it('should not allow Dopey to be used as a singer for songs', function () {
                const { context } = contextRef;

                // Hakuna Matata requires cost 4+ singer. Dopey costs 6 and normally qualifies,
                // but Tongue-Tied prevents Dopey from exerting to sing.
                // With 0 ink and only Dopey as a potential singer, the Sing option should not appear
                // (or Dopey should not be selectable as a singer).
                context.player1.clickCard(context.hakunaMatata);

                // The only play option available should be paying ink (which we don't have),
                // or Cancel. The Sing option should not be available since Dopey can't sing.
                expect(context.player1).not.toHaveEnabledPromptButton('Play Hakuna Matata (Sing)');
                expect(context.player1).not.toHaveEnabledPromptButton('Play Hakuna Matata (Sing Together)');
            });
        });

        describe('[Distant Melody] - gets +1 lore this turn when a song is played during your turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['dopey_drawn to music'],
                        hand: ['you can fly!'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should get +1 lore this turn when player1 plays a song during their turn', function () {
                const { context } = contextRef;

                // Dopey base lore is 2
                expect(context.dopeyDrawnToMusic.getQuestValue()).toBe(2);

                context.player1.clickCard(context.youCanFly);
                context.player1.clickPrompt('Play You Can Fly!');
                // You Can Fly! requires a target character to gain Evasive
                context.player1.clickCard(context.peteGamesReferee);

                // Dopey gains +1 lore this turn = 3
                expect(context.dopeyDrawnToMusic.getQuestValue()).toBe(3);
            });
        });

        describe('[Distant Melody] - once per turn limit (second song does not add more lore)', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['dopey_drawn to music'],
                        hand: ['you can fly!', 'hakuna matata'],
                        inkwell: 10
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should only get +1 lore once per turn even when two songs are played', function () {
                const { context } = contextRef;

                // Dopey base lore is 2
                expect(context.dopeyDrawnToMusic.getQuestValue()).toBe(2);

                // Play first song
                context.player1.clickCard(context.youCanFly);
                context.player1.clickPrompt('Play You Can Fly!');
                context.player1.clickCard(context.peteGamesReferee);

                // +1 lore after first song
                expect(context.dopeyDrawnToMusic.getQuestValue()).toBe(3);

                // Play second song — limit has been reached, no additional lore
                context.player1.clickCard(context.hakunaMatata);
                context.player1.clickPrompt('Play Hakuna Matata');

                // Still 3, not 4
                expect(context.dopeyDrawnToMusic.getQuestValue()).toBe(3);
            });
        });

        describe('[Distant Melody] - does NOT trigger when opponent plays a song', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['dopey_drawn to music'],
                    },
                    player2: {
                        hand: ['you can fly!'],
                        inkwell: 5,
                        character: ['pete_games referee']
                    }
                });
            });

            it('should NOT get +1 lore when the opponent plays a song on their turn', function () {
                const { context } = contextRef;

                // Dopey base lore is 2
                expect(context.dopeyDrawnToMusic.getQuestValue()).toBe(2);

                // Pass to player2's turn
                context.player1.passAction();

                // Player2 plays You Can Fly!
                context.player2.clickCard(context.youCanFly);
                context.player2.clickPrompt('Play You Can Fly!');
                context.player2.clickCard(context.peteGamesReferee);

                // Dopey's lore should remain at base value — ability only fires "during your turn"
                expect(context.dopeyDrawnToMusic.getQuestValue()).toBe(2);
            });
        });
    });
});
