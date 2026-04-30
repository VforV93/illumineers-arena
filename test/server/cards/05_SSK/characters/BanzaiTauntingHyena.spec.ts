describe('Banzai Taunting Hyena', function () {
    integration(function (contextRef) {
        describe('[HERE KITTY, KITTY, KITTY] When you play this character, you may exert chosen damaged character.', function () {
            describe('when there is a damaged character', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['banzai_taunting hyena'],
                            inkwell: 5
                        },
                        player2: {
                            character: [{ card: 'elsa_snow queen', damage: 2 }]
                        }
                    });
                });

                it('should exert the chosen damaged character', function () {
                    const { context } = contextRef;

                    expect(context.elsaSnowQueen.exerted).toBe(false);

                    context.player1.clickCard(context.banzaiTauntingHyena);
                    context.player1.clickPrompt('Play Banzai');

                    context.player1.clickCard(context.elsaSnowQueen);

                    expect(context.elsaSnowQueen.exerted).toBe(true);
                    expect(context.banzaiTauntingHyena).toBeInZone('character');
                });

                it('should allow passing', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.banzaiTauntingHyena);
                    context.player1.clickPrompt('Play Banzai');

                    context.player1.clickPrompt('Choose nothing');

                    expect(context.elsaSnowQueen.exerted).toBe(false);
                });
            });

            describe('when there are no damaged characters', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['banzai_taunting hyena'],
                            inkwell: 5
                        },
                        player2: {
                            character: ['elsa_snow queen']
                        }
                    });
                });

                it('should not prompt when no damaged characters', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.banzaiTauntingHyena);
                    context.player1.clickPrompt('Play Banzai');

                    expect(context.banzaiTauntingHyena).toBeInZone('character');
                    expect(context.elsaSnowQueen.exerted).toBe(false);
                });
            });
        });
    });
});
