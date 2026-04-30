describe('Stitch Team Underdog', function () {
    integration(function (contextRef) {
        describe('[HEAVE HO!] When you play this character, you may deal 2 damage to chosen character.', function () {
            describe('when dealing damage', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['stitch_team underdog'],
                            inkwell: 5
                        },
                        player2: {
                            character: ['elsa_snow queen']
                        }
                    });
                });

                it('should deal 2 damage to chosen character', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.stitchTeamUnderdog);
                    context.player1.clickPrompt('Play Stitch');

                    context.player1.clickCard(context.elsaSnowQueen);

                    expect(context.elsaSnowQueen.damage).toBe(2);
                    expect(context.stitchTeamUnderdog).toBeInZone('character');
                });
            });

            describe('when choosing not to deal damage', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['stitch_team underdog'],
                            inkwell: 5
                        },
                        player2: {
                            character: ['elsa_snow queen']
                        }
                    });
                });

                it('should not deal damage when choosing nothing', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.stitchTeamUnderdog);
                    context.player1.clickPrompt('Play Stitch');

                    context.player1.clickPrompt('Choose nothing');

                    expect(context.elsaSnowQueen.damage).toBe(0);
                    expect(context.stitchTeamUnderdog).toBeInZone('character');
                });
            });
        });
    });
});
