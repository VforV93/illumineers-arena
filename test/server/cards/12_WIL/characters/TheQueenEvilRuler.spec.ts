describe('The Queen Evil Ruler', function () {
    integration(function (contextRef) {
        describe('[Unequaled Cruelty] - gets +2 strength while opposing damaged character is in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['the queen_evil ruler']
                    },
                    player2: {
                        character: [{ card: 'pete_games referee', damage: 1 }]
                    }
                });
            });

            it('should have +2 strength while an opposing damaged character is in play', function () {
                const { context } = contextRef;

                // The Queen base S:2, +2 from ability = 4
                expect(context.theQueenEvilRuler.getStrength()).toBe(4);
            });
        });

        describe('[Unequaled Cruelty] - no buff when no opposing damaged character', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['the queen_evil ruler']
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should have base strength when no opposing character is damaged', function () {
                const { context } = contextRef;

                expect(context.theQueenEvilRuler.getStrength()).toBe(2);
            });
        });

        describe('[Unequaled Cruelty] - buff activates when opposing character takes damage', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['the queen_evil ruler', 'elsa_snow queen']
                    },
                    player2: {
                        character: [{ card: 'pete_games referee', exerted: true }]
                    }
                });
            });

            it('should gain +2 strength after the opposing character is damaged', function () {
                const { context } = contextRef;

                // Pete is undamaged — no buff
                expect(context.theQueenEvilRuler.getStrength()).toBe(2);

                // Elsa (S:2) challenges Pete — Pete takes 2 damage
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);

                // Pete is now damaged — The Queen gets +2 S
                expect(context.peteGamesReferee.damage).toBeGreaterThan(0);
                expect(context.theQueenEvilRuler.getStrength()).toBe(4);
            });
        });
    });
});
