describe('Bellwether - Master Manipulator', function() {
    integration(function(contextRef) {
        describe('Bellwether [VENDETTA] When this character is challenged and banished, put 1 damage counter on each opposing character.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['bellwether_master manipulator']
                    },
                    player2: {
                        character: ['stitch_carefree surfer', 'elsa_snow queen']
                    }
                });
            });

            it('should put 1 damage on each opposing character when banished in a challenge', function () {
                const { context } = contextRef;

                const initialStitchDamage = context.stitchCarefreeSurfer.damage;
                const initialElsaDamage = context.elsaSnowQueen.damage;

                // Bellwether quests to become exerted
                context.player1.clickCard(context.bellwetherMasterManipulator);
                context.player1.clickPrompt('Quest');
                context.player1.passAction();

                // Player 2 challenges Bellwether with Stitch
                context.player2.clickCard(context.stitchCarefreeSurfer);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.bellwetherMasterManipulator);

                expect(context.bellwetherMasterManipulator).toBeInZone('discard');

                // Stitch took 3 from the challenge plus 1 more from VENDETTA. Elsa only takes the triggered 1.
                expect(context.stitchCarefreeSurfer.damage).toBe(initialStitchDamage + 4);
                expect(context.elsaSnowQueen.damage).toBe(initialElsaDamage + 1);
            });
        });
    });
});
