describe('Stampede', function () {
    integration(function (contextRef) {
        describe('Stampede - Deal 2 damage to chosen damaged character', function () {
            describe('when targeting a damaged character', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['stampede'],
                            inkwell: 1
                        },
                        player2: {
                            character: [{ card: 'elsa_snow queen', damage: 1 }]
                        }
                    });
                });

                it('should deal 2 damage to the chosen damaged character', function () {
                    const { context } = contextRef;

                    expect(context.elsaSnowQueen.damage).toBe(1);

                    context.player1.clickCard(context.stampede);
                    context.player1.clickPrompt('Play Stampede');
                    context.player1.clickCard(context.elsaSnowQueen);

                    // 1 existing + 2 from Stampede = 3 damage, Elsa W:3 → banished
                    expect(context.elsaSnowQueen).toBeInZone('discard');
                    expect(context.stampede).toBeInZone('discard');
                });
            });

            describe('when targeting an undamaged character', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['stampede'],
                            inkwell: 1
                        },
                        player2: {
                            character: ['elsa_snow queen', { card: 'pete_games referee', damage: 2 }]
                        }
                    });
                });

                it('should not allow targeting an undamaged character', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.stampede);
                    context.player1.clickPrompt('Play Stampede');

                    // Only damaged Pete should be selectable, not undamaged Elsa
                    expect(context.player1).toBeAbleToSelectExactly([context.peteGamesReferee]);
                    expect(context.player1).not.toBeAbleToSelect(context.elsaSnowQueen);

                    context.player1.clickCard(context.peteGamesReferee);
                    expect(context.peteGamesReferee).toBeInZone('discard');
                });
            });
        });
    });
});
