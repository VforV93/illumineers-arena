describe('Triton\'s Decree', function () {
    integration(function (contextRef) {
        describe('Triton\'s Decree - Each opponent chooses one of their characters and deals 2 damage to them', function () {
            describe('when opponent has a character', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['triton\'s decree'],
                            inkwell: 1
                        },
                        player2: {
                            character: ['elsa_snow queen', 'doc_bold knight']
                        }
                    });
                });

                it('should prompt the opponent to choose one of their characters to deal 2 damage to', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.tritonsDecree);
                    context.player1.clickPrompt('Play Triton\'s Decree');

                    // Opponent chooses their own character to deal 2 damage to
                    expect(context.player2).toBeAbleToSelectExactly([context.elsaSnowQueen, context.docBoldKnight]);
                    context.player2.clickCard(context.elsaSnowQueen);

                    expect(context.elsaSnowQueen.damage).toBe(2);
                    expect(context.docBoldKnight.damage).toBe(0);
                    expect(context.tritonsDecree).toBeInZone('discard');
                });
            });
        });
    });
});
