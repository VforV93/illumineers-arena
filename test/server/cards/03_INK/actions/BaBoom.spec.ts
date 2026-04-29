describe('Ba-Boom!', function () {
    integration(function (contextRef) {
        describe('Ba-Boom! - Deal 2 damage to chosen character or location', function () {
            describe('when targeting a character', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['ba-boom!'],
                            inkwell: 2
                        },
                        player2: {
                            character: ['elsa_snow queen']
                        }
                    });
                });

                it('should deal 2 damage to the chosen character', function () {
                    const { context } = contextRef;

                    expect(context.elsaSnowQueen.damage).toBe(0);

                    context.player1.clickCard(context.baboom);
                    context.player1.clickPrompt('Play Ba-Boom!');
                    context.player1.clickCard(context.elsaSnowQueen);

                    expect(context.elsaSnowQueen.damage).toBe(2);
                    expect(context.baboom).toBeInZone('discard');
                });
            });

            describe('when targeting a location', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['ba-boom!'],
                            inkwell: 2
                        },
                        player2: {
                            location: ['agrabah_marketplace']
                        }
                    });
                });

                it('should deal 2 damage to the chosen location', function () {
                    const { context } = contextRef;

                    expect(context.agrabahMarketplace.damage).toBe(0);

                    context.player1.clickCard(context.baboom);
                    context.player1.clickPrompt('Play Ba-Boom!');
                    context.player1.clickCard(context.agrabahMarketplace);

                    expect(context.agrabahMarketplace.damage).toBe(2);
                });
            });
        });
    });
});
