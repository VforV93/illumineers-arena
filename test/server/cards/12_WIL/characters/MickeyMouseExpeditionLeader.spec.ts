describe('Mickey Mouse Expedition Leader', function () {
    integration(function (contextRef) {
        describe('[Secret Path] - debuffs opposing character when exerted and another ally quests', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'mickey mouse_expedition leader', exerted: true }, 'elsa_snow queen']
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should give chosen opposing character -2 strength when Mickey is exerted and another character quests', function () {
                const { context } = contextRef;

                const peteStrengthBefore = context.peteGamesReferee.getStrength();

                // Elsa quests — Mickey is exerted, Secret Path triggers
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Quest');

                // Select Pete to debuff
                expect(context.player1).toBeAbleToSelectAllOf([context.peteGamesReferee]);
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.peteGamesReferee.getStrength()).toBe(peteStrengthBefore - 2);
            });
        });

        describe('[Secret Path] - does NOT trigger when Mickey is NOT exerted', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['mickey mouse_expedition leader', 'elsa_snow queen']
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should not trigger when Mickey is ready (not exerted)', function () {
                const { context } = contextRef;

                const peteStrengthBefore = context.peteGamesReferee.getStrength();

                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Quest');

                // No Secret Path trigger — Mickey is not exerted
                expect(context.peteGamesReferee.getStrength()).toBe(peteStrengthBefore);
            });
        });

        describe('[Secret Path] - debuff expires at start of next turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'mickey mouse_expedition leader', exerted: true }, 'elsa_snow queen']
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should expire the -2 strength debuff at the start of the next turn', function () {
                const { context } = contextRef;

                const peteStrengthBefore = context.peteGamesReferee.getStrength();

                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Quest');
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.peteGamesReferee.getStrength()).toBe(peteStrengthBefore - 2);

                // End player1's turn, then player2's turn, then player1's next turn starts
                context.player1.passAction();
                context.player2.passAction();

                // At start of player1's next turn the lasting effect expires
                expect(context.peteGamesReferee.getStrength()).toBe(peteStrengthBefore);
            });
        });
    });
});
