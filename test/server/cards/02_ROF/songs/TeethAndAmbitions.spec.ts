describe('Teeth and Ambitions', function () {
    integration(function (contextRef) {
        describe('Teeth and Ambitions - Deal 2 damage to own character, then deal 2 damage to another character', function () {
            describe('when player has a character and opponent has a character', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['teeth and ambitions'],
                            character: ['pete_games referee'],
                            inkwell: 2
                        },
                        player2: {
                            character: ['elsa_snow queen']
                        }
                    });
                });

                it('should deal 2 damage to own character then 2 damage to another character', function () {
                    const { context } = contextRef;

                    expect(context.peteGamesReferee.damage).toBe(0);
                    expect(context.elsaSnowQueen.damage).toBe(0);

                    context.player1.clickCard(context.teethAndAmbitions);
                    context.player1.clickPrompt('Play Teeth and Ambitions');

                    // First: select own character to deal 2 damage to
                    context.player1.clickCard(context.peteGamesReferee);

                    // Then: select another character to deal 2 damage to
                    context.player1.clickCard(context.elsaSnowQueen);

                    expect(context.peteGamesReferee.damage).toBe(2);
                    expect(context.elsaSnowQueen.damage).toBe(2);
                    expect(context.teethAndAmbitions).toBeInZone('discard');
                });

                it('should not allow selecting the same character for both effects', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.teethAndAmbitions);
                    context.player1.clickPrompt('Play Teeth and Ambitions');
                    context.player1.clickCard(context.peteGamesReferee);

                    // Pete was already selected for first damage, should not be selectable again
                    expect(context.player1).not.toBeAbleToSelect(context.peteGamesReferee);
                    expect(context.player1).toBeAbleToSelect(context.elsaSnowQueen);

                    context.player1.clickCard(context.elsaSnowQueen);
                });
            });
        });
    });
});
