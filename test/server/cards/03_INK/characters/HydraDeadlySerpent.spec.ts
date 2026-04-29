describe('Hydra Deadly Serpent', function () {
    integration(function (contextRef) {
        describe('[WATCH THE TEETH] Whenever this character is dealt damage, deal that much damage to chosen opposing character', function () {
            describe('when Hydra is dealt damage by an action', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['hydra_deadly serpent']
                        },
                        player2: {
                            character: ['elsa_snow queen', 'doc_bold knight'],
                            hand: ['fire the cannons!'],
                            inkwell: 1
                        }
                    });
                });

                it('should deal the same amount of damage to a chosen opposing character', function () {
                    const { context } = contextRef;

                    expect(context.hydraDeadlySerpent.damage).toBe(0);
                    expect(context.elsaSnowQueen.damage).toBe(0);

                    // Opponent uses Fire the Cannons! to deal 2 damage to Hydra
                    context.player1.passAction();
                    context.player2.clickCard(context.fireTheCannons);
                    context.player2.clickPrompt('Play Fire the Cannons!');
                    context.player2.clickCard(context.hydraDeadlySerpent);

                    expect(context.hydraDeadlySerpent.damage).toBe(2);

                    // Hydra's Watch the Teeth triggers: deal 2 damage to chosen opposing character
                    context.player1.clickCard(context.elsaSnowQueen);

                    expect(context.elsaSnowQueen.damage).toBe(2);
                });
            });
        });
    });
});
