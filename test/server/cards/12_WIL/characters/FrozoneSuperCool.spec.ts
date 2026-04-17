describe('Frozone Super Cool', function () {
    integration(function (contextRef) {
        // =====================================================================
        // Rush keyword
        // =====================================================================
        describe('[Rush] - can challenge the turn played', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['frozone_super cool'],
                        inkwell: 6
                    },
                    player2: {
                        character: [{ card: 'pete_games referee', exerted: true }]
                    }
                });
            });

            it('should be able to challenge the turn it is played', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.frozoneSuperCool);
                context.player1.clickPrompt('Play Frozone');

                // No Super in play for Just Chill — no Trigger/Pass prompt
                // Frozone enters play and can immediately challenge (Rush)
                context.player1.clickCard(context.frozoneSuperCool);
                expect(context.player1).toHaveEnabledPromptButton('Challenge');
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);

                // Frozone S:6 vs Pete W:3 — Pete banished
                expect(context.peteGamesReferee).toBeInZone('discard');
            });
        });

        // =====================================================================
        // [Just Chill] — Super in play
        // =====================================================================
        describe('[Just Chill] - exerts opposing character when another Super is in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['mr. incredible_taking out the trash'],
                        hand: ['frozone_super cool'],
                        inkwell: 6
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should exert the chosen opposing character when triggered', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.frozoneSuperCool);
                context.player1.clickPrompt('Play Frozone');

                // Mr. Incredible is Super — Just Chill triggers (optional)
                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Trigger');

                // Select Pete to exert
                expect(context.player1).toBeAbleToSelectAllOf([context.peteGamesReferee]);
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.peteGamesReferee.exerted).toBeTrue();
            });
        });

        describe('[Just Chill] - passing does not exert', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['mr. incredible_taking out the trash'],
                        hand: ['frozone_super cool'],
                        inkwell: 6
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should not exert when ability is passed', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.frozoneSuperCool);
                context.player1.clickPrompt('Play Frozone');

                context.player1.clickPrompt('Pass');

                expect(context.peteGamesReferee.exerted).toBeFalse();
            });
        });

        describe('[Just Chill] - does not trigger when no other Super in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['elsa_snow queen'],
                        hand: ['frozone_super cool'],
                        inkwell: 6
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should not trigger when no other Super character is in play', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.frozoneSuperCool);
                context.player1.clickPrompt('Play Frozone');

                // Elsa is not Super — no Trigger/Pass prompt
                expect(context.peteGamesReferee.exerted).toBeFalse();
            });
        });
    });
});
