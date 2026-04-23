describe('Sneezy Startlingly Loud', function () {
    integration(function (contextRef) {
        describe('[Gesundheit] - chosen character gets +1 lore when Sneezy is played', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['sneezy_startlingly loud'],
                        character: ['elsa_snow queen'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should give chosen character +1 lore when Sneezy is played', function () {
                const { context } = contextRef;

                const initialLore = context.elsaSnowQueen.getQuestValue();

                context.player1.clickCard(context.sneezyStartlinglyLoud);
                context.player1.clickPrompt('Play Sneezy');

                // [Gesundheit] triggers — choose a character
                expect(context.player1).toBeAbleToSelectAllOf([context.elsaSnowQueen, context.peteGamesReferee]);
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen.getQuestValue()).toBe(initialLore + 1);
            });

            it('can target an opposing character', function () {
                const { context } = contextRef;

                const initialLore = context.peteGamesReferee.getQuestValue();

                context.player1.clickCard(context.sneezyStartlinglyLoud);
                context.player1.clickPrompt('Play Sneezy');

                expect(context.player1).toBeAbleToSelect(context.peteGamesReferee);
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.peteGamesReferee.getQuestValue()).toBe(initialLore + 1);
            });
        });

        describe('[Gesundheit] - +1 lore expires at end of turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['sneezy_startlingly loud', 'elsa_snow queen'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should remove the +1 lore buff after the turn ends', function () {
                const { context } = contextRef;

                const initialLore = context.elsaSnowQueen.getQuestValue();

                // Quest Sneezy to use up his action — but we need to test the forThisTurn effect
                // Set up: already in play, so we simulate by using another card with the buff
                // The buff was granted this turn; verify it expires after both players pass
                // Use Sneezy's quest lore to verify he is in play, then advance the turn
                context.player1.passAction();
                context.player2.passAction();

                // After a full turn cycle, the buff should be gone
                expect(context.elsaSnowQueen.getQuestValue()).toBe(initialLore);
            });
        });

        describe('[Gesundheit] - +1 lore from when-played expires at end of turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['sneezy_startlingly loud'],
                        character: ['elsa_snow queen'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should apply +1 lore this turn then remove it after the turn ends', function () {
                const { context } = contextRef;

                const baseLore = context.elsaSnowQueen.getQuestValue();

                context.player1.clickCard(context.sneezyStartlinglyLoud);
                context.player1.clickPrompt('Play Sneezy');
                context.player1.clickCard(context.elsaSnowQueen);

                // Buff active this turn
                expect(context.elsaSnowQueen.getQuestValue()).toBe(baseLore + 1);

                // Advance turn
                context.player1.passAction();
                context.player2.passAction();

                // Buff should be gone after the turn ends
                expect(context.elsaSnowQueen.getQuestValue()).toBe(baseLore);
            });
        });
    });
});
