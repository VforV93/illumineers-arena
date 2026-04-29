describe('Beast Forbidding Recluse', function () {
    integration(function (contextRef) {
        describe('[YOU\'RE NOT WELCOME HERE] When you play this character, you may deal 1 damage to chosen character', function () {
            describe('when triggering the optional ability', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['beast_forbidding recluse'],
                            inkwell: 4
                        },
                        player2: {
                            character: ['elsa_snow queen']
                        }
                    });
                });

                it('should deal 1 damage to the chosen character when ability is triggered', function () {
                    const { context } = contextRef;

                    expect(context.elsaSnowQueen.damage).toBe(0);

                    context.player1.clickCard(context.beastForbiddingRecluse);
                    context.player1.clickPrompt('Play Beast');

                    context.player1.clickCard(context.elsaSnowQueen);

                    expect(context.elsaSnowQueen.damage).toBe(1);
                    expect(context.beastForbiddingRecluse).toBeInZone('character');
                });

                it('should allow declining the ability', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.beastForbiddingRecluse);
                    context.player1.clickPrompt('Play Beast');

                    context.player1.clickPrompt('Pass');

                    expect(context.elsaSnowQueen.damage).toBe(0);
                    expect(context.beastForbiddingRecluse).toBeInZone('character');
                });
            });
        });
    });
});
