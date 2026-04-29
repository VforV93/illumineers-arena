describe('Avalanche', function () {
    integration(function (contextRef) {
        describe('Avalanche - Deal 1 damage to each opposing character. You may banish chosen location.', function () {
            describe('when opponent has multiple characters', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['avalanche'],
                            inkwell: 4
                        },
                        player2: {
                            character: ['elsa_snow queen', 'doc_bold knight']
                        }
                    });
                });

                it('should deal 1 damage to each opposing character', function () {
                    const { context } = contextRef;

                    expect(context.elsaSnowQueen.damage).toBe(0);
                    expect(context.docBoldKnight.damage).toBe(0);

                    context.player1.clickCard(context.avalanche);
                    context.player1.clickPrompt('Play Avalanche');

                    expect(context.elsaSnowQueen.damage).toBe(1);
                    expect(context.docBoldKnight.damage).toBe(1);
                    expect(context.avalanche).toBeInZone('discard');
                });
            });

            describe('when opponent has a location', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['avalanche'],
                            inkwell: 4
                        },
                        player2: {
                            character: ['elsa_snow queen'],
                            location: ['agrabah_marketplace']
                        }
                    });
                });

                it('should allow optionally banishing a location', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.avalanche);
                    context.player1.clickPrompt('Play Avalanche');

                    // Choose to banish the location
                    context.player1.clickCard(context.agrabahMarketplace);

                    expect(context.elsaSnowQueen.damage).toBe(1);
                    expect(context.agrabahMarketplace).toBeInZone('discard');
                });

                it('should allow skipping the location banish', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.avalanche);
                    context.player1.clickPrompt('Play Avalanche');

                    context.player1.clickPrompt('Choose nothing');

                    expect(context.elsaSnowQueen.damage).toBe(1);
                    expect(context.agrabahMarketplace).toBeInZone('location');
                });
            });
        });
    });
});
