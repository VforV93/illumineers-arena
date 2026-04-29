describe('The Island of Nomanisan Syndrome\'s Headquarters', function () {
    integration(function (contextRef) {
        // =========================================================
        // [Research & Development] — Robot characters while here
        // =========================================================
        describe('[Research & Development] - Robot character at this location gets +1 strength and +1 willpower', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        // omnidroid_v.9 is a Robot (S:4, W:3)
                        location: [{ card: 'the island of nomanisan_syndrome\'s headquarters', charactersIn: ['omnidroid_v.9'] }],
                        character: ['omnidroid_v.9'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should grant +1 strength and +1 willpower to a Robot character at this location', function () {
                const { context } = contextRef;

                // omnidroid_v.9 is in the location — should have +1/+1
                expect(context.omnidroidV9.getStrength()).toBe(5);   // 4 + 1
                expect(context.omnidroidV9.getWillpower()).toBe(4);  // 3 + 1
            });
        });

        describe('[Research & Development] - Non-Robot character at this location does NOT get the buff', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        // elsa_snow queen is NOT a Robot (S:2, W:3)
                        location: [{ card: 'the island of nomanisan_syndrome\'s headquarters', charactersIn: ['elsa_snow queen'] }],
                        character: ['elsa_snow queen'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should NOT buff a non-Robot character at this location', function () {
                const { context } = contextRef;

                expect(context.elsaSnowQueen.getStrength()).toBe(2);   // base, no buff
                expect(context.elsaSnowQueen.getWillpower()).toBe(3);  // base, no buff
            });
        });

        describe('[Research & Development] - Robot character NOT at this location does NOT get the buff', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        // omnidroid_v.9 in play but NOT inside the location
                        location: ['the island of nomanisan_syndrome\'s headquarters'],
                        character: ['omnidroid_v.9'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should NOT buff a Robot character that is not at this location', function () {
                const { context } = contextRef;

                expect(context.omnidroidV9.getStrength()).toBe(4);   // base only
                expect(context.omnidroidV9.getWillpower()).toBe(3);  // base only
            });
        });

        // =========================================================
        // [Cheap Shot] — character at location banishes another in challenge
        // =========================================================
        describe('[Cheap Shot] - triggers when a character at this location banishes another in a challenge', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        // omnidroid_v.9 (S:4+1=5) at location will banish pete (W:3)
                        location: [{ card: 'the island of nomanisan_syndrome\'s headquarters', charactersIn: ['omnidroid_v.9'] }],
                        character: ['omnidroid_v.9'],
                        inkwell: 5
                    },
                    player2: {
                        character: [{ card: 'pete_games referee', exerted: true }, 'elsa_snow queen']
                    }
                });
            });

            it('should trigger Cheap Shot when a character at this location banishes another in a challenge', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.omnidroidV9);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);

                // Pete W:3, omnidroid S:5 (4+1) → Pete banished
                expect(context.peteGamesReferee).toBeInZone('discard');

                // Cheap Shot triggers (optional) — goes directly to targeting mode with a Pass button
                // Deal 2 damage to chosen character
                expect(context.player1).toBeAbleToSelectAllOf([context.elsaSnowQueen]);
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen.damage).toBe(2);
            });

            it('should allow passing Cheap Shot without dealing damage', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.omnidroidV9);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.peteGamesReferee).toBeInZone('discard');

                // Pass the Cheap Shot targeting prompt
                context.player1.clickPrompt('Choose nothing');

                expect(context.elsaSnowQueen.damage).toBe(0);
            });
        });

        describe('[Cheap Shot] - only triggers once per turn (limit perRound)', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        location: [{ card: 'the island of nomanisan_syndrome\'s headquarters', charactersIn: ['omnidroid_v.9'] }],
                        character: ['omnidroid_v.9', 'mr. incredible_taking out the trash'],
                        inkwell: 5
                    },
                    player2: {
                        character: [
                            { card: 'pete_games referee', exerted: true },
                            { card: 'elsa_snow queen', exerted: true }
                        ]
                    }
                });
            });

            it('should not trigger Cheap Shot a second time the same turn', function () {
                const { context } = contextRef;

                // First challenge — Cheap Shot triggers, goes to targeting mode, pass it
                context.player1.clickCard(context.omnidroidV9);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);

                // Pass the Cheap Shot targeting prompt
                context.player1.clickPrompt('Choose nothing');

                // Second challenge — move Mr. Incredible into the location first
                context.player1.clickCard(context.mrIncredibleTakingOutTheTrash);
                context.player1.clickPrompt('Move to Location');
                context.player1.clickCard(context.theIslandOfNomanisanSyndromesHeadquarters);

                context.player1.clickCard(context.mrIncredibleTakingOutTheTrash);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.elsaSnowQueen);

                // Elsa banished (Mr. Incredible S:4 >= Elsa W:3)
                // Cheap Shot should NOT trigger again this turn (perRound limit exhausted)
                // If it had triggered, there would be an unresolved prompt and the test would error
                expect(context.elsaSnowQueen).toBeInZone('discard');
            });
        });

        describe('[Cheap Shot] - does not trigger for a character NOT at this location', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        // mr. incredible is NOT inside the location
                        location: ['the island of nomanisan_syndrome\'s headquarters'],
                        character: ['mr. incredible_taking out the trash'],
                        inkwell: 5
                    },
                    player2: {
                        character: [{ card: 'pete_games referee', exerted: true }]
                    }
                });
            });

            it('should not trigger Cheap Shot when the challenging character is not at this location', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.mrIncredibleTakingOutTheTrash);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);

                // Pete banished (Mr. Incredible S:4 >= Pete W:3)
                expect(context.peteGamesReferee).toBeInZone('discard');

                // Cheap Shot should NOT trigger — attacker is not at the location
                // If it had triggered, there would be an unresolved targeting prompt and
                // the test would error when trying to proceed without resolving it
            });
        });
    });
});
