describe('Anna Eager Acolyte', function () {
    integration(function (contextRef) {
        describe('[GROWING POWERS] When you play this character, each opponent chooses and exerts one of their ready characters.', function () {
            describe('when opponent has ready characters', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['anna_eager acolyte'],
                            inkwell: 5
                        },
                        player2: {
                            character: ['elsa_snow queen', 'yzma_scary beyond all reason']
                        }
                    });
                });

                it('should prompt opponent to exert one of their ready characters', function () {
                    const { context } = contextRef;

                    expect(context.elsaSnowQueen.exerted).toBe(false);
                    expect(context.yzmaScaryBeyondAllReason.exerted).toBe(false);

                    context.player1.clickCard(context.annaEagerAcolyte);
                    context.player1.clickPrompt('Play Anna');

                    // Opponent chooses which character to exert
                    context.player2.clickCard(context.elsaSnowQueen);

                    expect(context.elsaSnowQueen.exerted).toBe(true);
                    expect(context.yzmaScaryBeyondAllReason.exerted).toBe(false);
                    expect(context.annaEagerAcolyte).toBeInZone('character');
                });

                it('should allow opponent to choose which character to exert', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.annaEagerAcolyte);
                    context.player1.clickPrompt('Play Anna');

                    context.player2.clickCard(context.yzmaScaryBeyondAllReason);

                    expect(context.yzmaScaryBeyondAllReason.exerted).toBe(true);
                    expect(context.elsaSnowQueen.exerted).toBe(false);
                });
            });

            describe('when opponent has no characters', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['anna_eager acolyte'],
                            inkwell: 5
                        },
                        player2: {}
                    });
                });

                it('should not prompt when opponent has no characters', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.annaEagerAcolyte);
                    context.player1.clickPrompt('Play Anna');

                    expect(context.annaEagerAcolyte).toBeInZone('character');
                });
            });
        });
    });
});
