describe('Mr. Incredible Super Strong', function () {
    integration(function (contextRef) {
        // =====================================================================
        // [Always United] — +2 S per other friendly character
        // =====================================================================
        describe('[Always United] - gains +2 strength per other character', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['mr. incredible_super strong', 'elsa_snow queen', 'pete_games referee']
                    },
                    player2: {}
                });
            });

            it('should have +4 strength with 2 other characters in play', function () {
                const { context } = contextRef;

                // Base S:6, +2 per other character (2) = 10
                expect(context.mrIncredibleSuperStrong.getStrength()).toBe(10);
            });
        });

        describe('[Always United] - base strength with no other characters', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['mr. incredible_super strong']
                    },
                    player2: {}
                });
            });

            it('should have base strength of 6 with no other characters', function () {
                const { context } = contextRef;

                expect(context.mrIncredibleSuperStrong.getStrength()).toBe(6);
            });
        });

        // =====================================================================
        // [Let's Do This!] — draw when Super character challenges
        // =====================================================================
        describe('[Let\'s Do This!] - draws a card when a Super character challenges', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['mr. incredible_super strong'],
                        deck: ['basil_practiced detective']
                    },
                    player2: {
                        character: [{ card: 'pete_games referee', exerted: true }]
                    }
                });
            });

            it('should draw 1 card when a Super character challenges', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                // Mr. Incredible (Super) challenges Pete
                context.player1.clickCard(context.mrIncredibleSuperStrong);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);

                // [Let's Do This!] fires: draw 1 card
                expect(context.player1.hand.length).toBe(initialHandSize + 1);
            });
        });

        describe('[Let\'s Do This!] - does not draw when a non-Super character challenges', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['mr. incredible_super strong', 'elsa_snow queen'],
                        deck: ['basil_practiced detective']
                    },
                    player2: {
                        character: [{ card: 'pete_games referee', exerted: true }]
                    }
                });
            });

            it('should not draw when a non-Super character challenges', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                // Elsa (NOT Super) challenges Pete
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);

                // No draw — Elsa is not Super
                expect(context.player1.hand.length).toBe(initialHandSize);
            });
        });
    });
});
