describe('Elsa The Fifth Spirit', function () {
    integration(function (contextRef) {
        describe('[CRYSTALLIZE] When you play this character, exert chosen opposing character.', function () {
            describe('when opponent has characters', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['elsa_the fifth spirit'],
                            inkwell: 10
                        },
                        player2: {
                            character: ['yzma_scary beyond all reason']
                        }
                    });
                });

                it('should exert the chosen opposing character', function () {
                    const { context } = contextRef;

                    expect(context.yzmaScaryBeyondAllReason.exerted).toBe(false);

                    context.player1.clickCard(context.elsaTheFifthSpirit);
                    context.player1.clickPrompt('Play Elsa');

                    context.player1.clickCard(context.yzmaScaryBeyondAllReason);

                    expect(context.yzmaScaryBeyondAllReason.exerted).toBe(true);
                    expect(context.elsaTheFifthSpirit).toBeInZone('character');
                });

                it('should only be able to target opposing characters', function () {
                    const { context } = contextRef;

                    // Add own character to test targeting
                    // Setup is player1 plays Elsa — own characters are not targetable
                    context.player1.clickCard(context.elsaTheFifthSpirit);
                    context.player1.clickPrompt('Play Elsa');

                    expect(context.player1).toBeAbleToSelectExactly([context.yzmaScaryBeyondAllReason]);
                });
            });
        });
    });
});
