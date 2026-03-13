describe('Mulan Standing Her Ground', function() {
    integration(function(contextRef) {
        describe('Mulan Standing Her Ground\'s ability [FLOWING BLADE] During your turn, if you\'ve put a card under one of your characters or locations this turn, this character takes no damage from challenges.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            { card: 'mulan_standing her ground', exerted: false },
                            'gaston_frightful bully'  // has Boost 2 - will put a card under itself
                        ],
                        deck: ['elsa_snow queen', 'doc_bold knight'],
                        inkwell: 5
                    },
                    player2: {
                        character: [{ card: 'stitch_carefree surfer', exerted: true }]
                    }
                });
            });

            it('should take no damage during your turn when a card was put under a character this turn', function () {
                const { context } = contextRef;

                // Use Boost to put a card under Gaston this turn
                context.player1.clickCard(context.gastonFrightfulBully);
                expect(context.player1).toHaveEnabledPromptButton('[Boost] 2<INK_COST>');
                context.player1.clickPrompt('[Boost] 2<INK_COST>');

                // Now Mulan has damage prevention during this (player 1's) turn
                // Mulan challenges exerted Stitch
                context.player1.clickCard(context.mulanStandingHerGround);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.stitchCarefreeSurfer);

                // Mulan should take no damage from the challenge
                // (Stitch has strength 4, but Flowing Blade prevents all damage during player 1's turn)
                expect(context.mulanStandingHerGround.damage).toBe(0);
                expect(context.mulanStandingHerGround).toBeInZone('character');
            });
        });

        describe('Mulan Standing Her Ground - no card put under this turn', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['mulan_standing her ground'],
                        inkwell: 5
                    },
                    player2: {
                        character: [{ card: 'stitch_carefree surfer', exerted: true }]
                    }
                });
            });

            it('should take damage normally when no card was put under a character this turn', function () {
                const { context } = contextRef;

                // No card was put under any character this turn
                // Mulan challenges Stitch directly
                context.player1.clickCard(context.mulanStandingHerGround);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.stitchCarefreeSurfer);

                // Mulan should take damage normally (Stitch has strength 4)
                // Mulan willpower is 2, so she gets banished
                expect(context.mulanStandingHerGround).toBeInZone('discard');
            });
        });
    });
});
