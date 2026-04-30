describe('RLS Legacy\'s Cannon', function () {
    integration(function (contextRef) {
        describe('[BA-BOOM!] exert + 2 ink + discard a card to deal 2 damage to chosen character or location', function () {
            describe('when targeting a character', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            item: ['rls legacy\'s cannon'],
                            hand: ['elsa_snow queen'],
                            inkwell: 2
                        },
                        player2: {
                            character: ['pete_games referee']
                        }
                    });
                });

                it('should deal 2 damage to chosen character after discarding a card', function () {
                    const { context } = contextRef;

                    expect(context.peteGamesReferee.damage).toBe(0);

                    context.player1.clickCard(context.rlsLegacysCannon);
                    context.player1.clickPrompt('[BA-BOOM!] <EXERT>, 2 <INK_COST>, Discard a card — Deal 2 damage to chosen character or location.');

                    // Discard a card from hand as cost
                    context.player1.clickCard(context.elsaSnowQueen);

                    // Select target
                    context.player1.clickCard(context.peteGamesReferee);

                    expect(context.peteGamesReferee.damage).toBe(2);
                    expect(context.elsaSnowQueen).toBeInZone('discard');
                    expect(context.rlsLegacysCannon.exerted).toBe(true);
                    expect(context.player1.exertedInkCount).toBe(2);
                });
            });

            describe('when targeting a location', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            item: ['rls legacy\'s cannon'],
                            hand: ['elsa_snow queen'],
                            inkwell: 2
                        },
                        player2: {
                            location: ['agrabah_marketplace']
                        }
                    });
                });

                it('should deal 2 damage to chosen location', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.rlsLegacysCannon);
                    context.player1.clickPrompt('[BA-BOOM!] <EXERT>, 2 <INK_COST>, Discard a card — Deal 2 damage to chosen character or location.');
                    context.player1.clickCard(context.elsaSnowQueen);
                    context.player1.clickCard(context.agrabahMarketplace);

                    expect(context.agrabahMarketplace.damage).toBe(2);
                });
            });
        });
    });
});
