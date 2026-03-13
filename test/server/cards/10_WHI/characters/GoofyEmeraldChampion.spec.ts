describe('Goofy - Emerald Champion', function() {
    integration(function(contextRef) {
        describe('Goofy [EVEN THE SCORE] Whenever one of your other Emerald characters is challenged and banished, banish the challenging character.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'goofy_emerald champion',
                            'mushu_sneaky dragon'
                        ]
                    },
                    player2: {
                        character: ['stitch_carefree surfer']
                    }
                });
            });

            it('should banish the challenging character when a friendly Emerald character is banished in a challenge', function () {
                const { context } = contextRef;

                // Nick quests to become exerted
                context.player1.clickCard(context.mushuSneakyDragon);
                context.player1.clickPrompt('Quest');
                context.player1.passAction();

                // Player 2 challenges Mushu with Stitch
                context.player2.clickCard(context.stitchCarefreeSurfer);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.mushuSneakyDragon);

                // Mushu should be banished
                expect(context.mushuSneakyDragon).toBeInZone('discard');

                // Stitch should also be banished by Goofy's ability
                expect(context.stitchCarefreeSurfer).toBeInZone('discard');
            });
        });

        describe('Goofy [PROVIDE COVER] Your other Emerald characters gain Ward.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'goofy_emerald champion',
                            'mushu_sneaky dragon',
                            'elsa_snow queen'                       // non-Emerald
                        ]
                    },
                    player2: {
                        hand: ['fire the cannons!'],
                        inkwell: 5
                    }
                });
            });

            it('should give Ward to other friendly Emerald characters but not non-Emerald characters', function () {
                const { context } = contextRef;

                // Mushu (Emerald) should have Ward from Goofy's constant ability
                expect(context.mushuSneakyDragon.hasSomeKeyword('ward')).toBeTrue();

                // Elsa (non-Emerald) should not have Ward
                expect(context.elsaSnowQueen.hasSomeKeyword('ward')).toBeFalse();

                // Goofy himself should not have Ward from this ability
                expect(context.goofyEmeraldChampion.hasSomeKeyword('ward')).toBeFalse();
            });

            it('should prevent opponent from targeting Emerald characters with actions', function () {
                const { context } = contextRef;

                context.player1.passAction();

                // Player 2 tries to target with Fire the Cannons
                context.player2.clickCard(context.fireTheCannons);
                context.player2.clickPrompt('Play Fire the Cannons!');

                // Mushu has Ward - opponent cannot choose him except to challenge
                expect(context.player2).toBeAbleToSelectNoneOf([context.mushuSneakyDragon]);
                // Elsa does not have Ward - can be targeted
                expect(context.player2).toBeAbleToSelect(context.elsaSnowQueen);
            });
        });
    });
});
