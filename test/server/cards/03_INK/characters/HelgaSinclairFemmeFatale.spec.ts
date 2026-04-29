describe('Helga Sinclair Femme Fatale', function () {
    integration(function (contextRef) {
        describe('[THIS CHANGES EVERYTHING] Whenever this character quests, you may deal 3 damage to chosen damaged character', function () {
            describe('when triggering against a damaged character', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['helga sinclair_femme fatale']
                        },
                        player2: {
                            character: [{ card: 'pete_games referee', damage: 2 }]
                        }
                    });
                });

                it('should deal 3 damage to chosen damaged character when questing', function () {
                    const { context } = contextRef;

                    expect(context.peteGamesReferee.damage).toBe(2);

                    context.player1.clickCard(context.helgaSinclairFemmeFatale);
                    context.player1.clickPrompt('Quest');

                    context.player1.clickCard(context.peteGamesReferee);

                    // Pete W:4 - 2 existing - 3 new = 5 damage total → banished
                    expect(context.peteGamesReferee).toBeInZone('discard');
                });

                it('should allow skipping the ability', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.helgaSinclairFemmeFatale);
                    context.player1.clickPrompt('Quest');

                    context.player1.clickPrompt('Choose nothing');

                    expect(context.peteGamesReferee.damage).toBe(2);
                });
            });

            describe('when no damaged characters are available', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['helga sinclair_femme fatale']
                        },
                        player2: {
                            character: ['elsa_snow queen']
                        }
                    });
                });

                it('should not offer trigger when no damaged characters exist', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.helgaSinclairFemmeFatale);
                    context.player1.clickPrompt('Quest');

                    // No damaged targets — ability has no valid targets, auto-resolves or auto-passes
                    expect(context.helgaSinclairFemmeFatale.exerted).toBe(true);
                    expect(context.elsaSnowQueen.damage).toBe(0);
                });
            });
        });
    });
});
