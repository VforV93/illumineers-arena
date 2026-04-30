describe('Ed Laughing Hyena', function () {
    integration(function (contextRef) {
        describe('[CAUSE A PANIC] When you play this character, you may deal 2 damage to chosen damaged character.', function () {
            describe('when there is a damaged character', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['ed_laughing hyena'],
                            inkwell: 5
                        },
                        player2: {
                            character: [{ card: 'yzma_scary beyond all reason', damage: 1 }]
                        }
                    });
                });

                it('should deal 2 damage to chosen damaged character', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.edLaughingHyena);
                    context.player1.clickPrompt('Play Ed');

                    context.player1.clickCard(context.yzmaScaryBeyondAllReason);

                    expect(context.yzmaScaryBeyondAllReason.damage).toBe(3);
                    expect(context.edLaughingHyena).toBeInZone('character');
                });

                it('should allow passing', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.edLaughingHyena);
                    context.player1.clickPrompt('Play Ed');

                    context.player1.clickPrompt('Choose nothing');

                    expect(context.yzmaScaryBeyondAllReason.damage).toBe(1);
                });
            });

            describe('when there are no damaged characters', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['ed_laughing hyena'],
                            inkwell: 5
                        },
                        player2: {
                            character: ['elsa_snow queen']
                        }
                    });
                });

                it('should not prompt when no damaged characters', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.edLaughingHyena);
                    context.player1.clickPrompt('Play Ed');

                    expect(context.edLaughingHyena).toBeInZone('character');
                });
            });
        });
    });
});
