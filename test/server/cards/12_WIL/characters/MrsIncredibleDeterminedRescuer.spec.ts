describe('Mrs. Incredible Determined Rescuer', function () {
    integration(function (contextRef) {
        // =====================================================================
        // [Pull Back] — your characters gain Resist +1
        // =====================================================================
        describe('[Pull Back] - your characters gain Resist +1', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['mrs. incredible_determined rescuer', { card: 'elsa_snow queen', exerted: true }]
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should reduce damage to your characters by 1', function () {
                const { context } = contextRef;

                // Pete (S:3) challenges Elsa (W:3, Resist +1 from Mrs. Incredible)
                // Normally: 3 damage → banished. With Resist +1: 2 damage → survives
                context.player1.passAction();

                context.player2.clickCard(context.peteGamesReferee);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.elsaSnowQueen);

                // Elsa survives (2 damage, W:3 > 2)
                expect(context.elsaSnowQueen).not.toBeInZone('discard');
                expect(context.elsaSnowQueen.damage).toBe(2);
            });
        });

        // =====================================================================
        // [Regroup] — ready a Super character when another char is banished in challenge
        // =====================================================================
        describe('[Regroup] - readies a Super character when another is banished in challenge', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'mrs. incredible_determined rescuer',
                            { card: 'mr. incredible_taking out the trash', exerted: true },
                            'woody_leader of the toys'
                        ]
                    },
                    player2: {
                        character: [{ card: 'pete_games referee', exerted: true }]
                    }
                });
            });

            it('should allow readying a Super character when triggered', function () {
                const { context } = contextRef;

                // Woody (S:3) challenges Pete (W:3) — Pete banished
                context.player1.clickCard(context.woodyLeaderOfTheToys);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.peteGamesReferee).toBeInZone('discard');

                // [Regroup] fires — optional Trigger/Pass
                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Trigger');

                // Select Mr. Incredible (Super, exerted) to ready
                expect(context.player1).toBeAbleToSelectAllOf([context.mrIncredibleTakingOutTheTrash]);
                context.player1.clickCard(context.mrIncredibleTakingOutTheTrash);

                // Mr. Incredible is now ready
                expect(context.mrIncredibleTakingOutTheTrash.exerted).toBeFalse();
            });
        });

        describe('[Regroup] - readied Super cannot quest this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'mrs. incredible_determined rescuer',
                            { card: 'mr. incredible_taking out the trash', exerted: true },
                            'woody_leader of the toys'
                        ]
                    },
                    player2: {
                        // Elsa stays exerted after Pete is banished, giving Mr. I a challenge target
                        character: [
                            { card: 'pete_games referee', exerted: true },
                            { card: 'elsa_snow queen', exerted: true }
                        ]
                    }
                });
            });

            it('should prevent the readied Super from questing for the rest of the turn', function () {
                const { context } = contextRef;

                // Woody (S:3) challenges Pete (W:3) — Pete banished
                context.player1.clickCard(context.woodyLeaderOfTheToys);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);

                // [Regroup] fires
                context.player1.clickPrompt('Trigger');
                context.player1.clickCard(context.mrIncredibleTakingOutTheTrash);

                // Mr. Incredible is ready but cannot quest this turn (Regroup restriction)
                // Elsa is still exerted so Challenge is a valid action, but Quest is forbidden
                context.player1.clickCard(context.mrIncredibleTakingOutTheTrash);
                expect(context.player1).not.toHaveEnabledPromptButton('Quest');
                expect(context.player1).toHaveEnabledPromptButton('Challenge');
            });
        });

        describe('[Regroup] - does not trigger during opponent\'s turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'mrs. incredible_determined rescuer',
                            { card: 'elsa_snow queen', exerted: true }
                        ]
                    },
                    player2: {
                        character: ['mr. incredible_taking out the trash']
                    }
                });
            });

            it('should not trigger during the opponent\'s turn', function () {
                const { context } = contextRef;

                context.player1.passAction();

                // Player2 challenges Elsa during player2's turn
                context.player2.clickCard(context.mrIncredibleTakingOutTheTrash);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen).toBeInZone('discard');

                // No Trigger/Pass prompt for player1 — it's not player1's turn
                // Player2 continues their turn normally
                expect(context.player2).toHavePrompt('Choose an action');
            });
        });
    });
});
