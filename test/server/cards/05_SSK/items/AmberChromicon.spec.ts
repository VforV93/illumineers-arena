describe('Amber Chromicon', function () {
    integration(function (contextRef) {
        describe('[AMBER LIGHT] <EXERT> — Remove up to 1 damage from each of your characters.', function () {
            describe('when your characters have damage', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            item: ['amber chromicon'],
                            character: [
                                { card: 'elsa_snow queen', damage: 2 },
                                { card: 'flounder_voice of reason', damage: 1 }
                            ],
                            inkwell: 5
                        },
                        player2: {}
                    });
                });

                it('should remove 1 damage from each of your characters', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.amberChromicon);
                    context.player1.clickPrompt('[AMBER LIGHT] <EXERT> — Remove up to 1 damage from each of your characters.');

                    expect(context.elsaSnowQueen.damage).toBe(1);
                    expect(context.flounderVoiceOfReason.damage).toBe(0);
                    expect(context.amberChromicon.exerted).toBe(true);
                });
            });

        });
    });
});
