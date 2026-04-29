describe('Dale Ready For His Shot', function () {
    integration(function (contextRef) {
        // [Spike Suit] During challenges, your characters deal damage with their {W} instead of their {S}.

        describe('[Spike Suit] - friendly attacker uses Willpower for challenge damage', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        // young macintosh: S:4, W:2 — without Dale would deal 4 damage
                        character: ['dale_ready for his shot', 'young macintosh_proud son']
                    },
                    player2: {
                        // elsa: W:3 — survives 2 damage (W) but would be banished by 4 damage (S)
                        character: [{ card: 'elsa_snow queen', exerted: true }]
                    }
                });
            });

            it('should deal Willpower damage when a friendly character challenges', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.youngMacintoshProudSon);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.elsaSnowQueen);

                // Damage = Young Macintosh's Willpower (2), not Strength (4)
                expect(context.elsaSnowQueen.damage).toBe(2);
                expect(context.elsaSnowQueen).toBeInZone('character');
            });
        });

        describe('[Spike Suit] - friendly defender uses Willpower for retaliation', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'dale_ready for his shot',
                            // exerted so player2 can challenge
                            { card: 'young macintosh_proud son', exerted: true }
                        ]
                    },
                    player2: {
                        // pete: S:3, W:3 — without Dale, Young Mac would retaliate with 4 (S) and banish Pete
                        character: ['pete_games referee']
                    }
                });
            });

            it('should retaliate with Willpower when a friendly character is challenged', function () {
                const { context } = contextRef;

                context.player1.passAction();

                context.player2.clickCard(context.peteGamesReferee);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.youngMacintoshProudSon);

                // Young Mac (W:2) is banished by Pete's S:3
                expect(context.youngMacintoshProudSon).toBeInZone('discard');
                // Young Mac retaliates with W (2), not S (4) — Pete (W:3) survives
                expect(context.peteGamesReferee.damage).toBe(2);
                expect(context.peteGamesReferee).toBeInZone('character');
            });
        });

        describe('[Spike Suit] - applies to Dale himself', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        // dale: S:0, W:4 — without effect would deal 0 damage
                        character: ['dale_ready for his shot']
                    },
                    player2: {
                        // pete: W:3 — banished by Dale's W:4 damage
                        character: [{ card: 'pete_games referee', exerted: true }]
                    }
                });
            });

            it('should let Dale deal Willpower damage when challenging', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.daleReadyForHisShot);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);

                // Dale deals 4 (W) — Pete banished
                expect(context.peteGamesReferee).toBeInZone('discard');
                // Pete's S:3 retaliation hits Dale (W:4 — survives with 3 damage)
                expect(context.daleReadyForHisShot.damage).toBe(3);
                expect(context.daleReadyForHisShot).toBeInZone('character');
            });
        });

        describe('[Spike Suit] - control: without Dale, characters use Strength', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['young macintosh_proud son']
                    },
                    player2: {
                        character: [{ card: 'elsa_snow queen', exerted: true }]
                    }
                });
            });

            it('should deal Strength damage when Dale is not in play', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.youngMacintoshProudSon);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.elsaSnowQueen);

                // No Dale — damage = S (4), Elsa (W:3) banished
                expect(context.elsaSnowQueen).toBeInZone('discard');
            });
        });

        describe('[Spike Suit] - Challenger +N bonus does not add to Willpower damage', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        // captain hook (forceful duelist): S:1, W:2, Challenger +2
                        // Without Dale, while challenging deals S+2 = 3 damage
                        // With Dale, deals W only = 2 damage (Challenger's +2 is on Strength which is unused)
                        character: ['dale_ready for his shot', 'captain hook_forceful duelist']
                    },
                    player2: {
                        // pete: W:3 — survives 2 damage, banished by 3+ damage
                        character: [{ card: 'pete_games referee', exerted: true }]
                    }
                });
            });

            it('should deal only Willpower damage even with Challenger keyword', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.captainHookForcefulDuelist);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);

                // Damage = W (2), NOT S+Challenger (1+2=3) and NOT W+Challenger (2+2=4)
                expect(context.peteGamesReferee.damage).toBe(2);
                expect(context.peteGamesReferee).toBeInZone('character');
            });
        });
    });
});
