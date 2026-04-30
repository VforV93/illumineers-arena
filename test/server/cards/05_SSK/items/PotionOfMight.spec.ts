describe('Potion of Might', function () {
    integration(function (contextRef) {
        describe('[VILE CONCOCTION] 1, Banish this item — Chosen character gets +3 strength this turn (+4 if Villain).', function () {
            describe('when targeting a non-Villain character', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            item: ['potion of might'],
                            character: ['elsa_snow queen'],
                            inkwell: 5
                        },
                        player2: {}
                    });
                });

                it('should give +3 strength to a non-Villain character', function () {
                    const { context } = contextRef;

                    const strengthBefore = context.elsaSnowQueen.getStrength();

                    context.player1.clickCard(context.potionOfMight);
                    context.player1.clickPrompt('[VILE CONCOCTION] 1 <INK_COST>, Banish this item — Chosen character gets +3 <STRENGTH> this turn. If a Villain character is chosen, they get +4 <STRENGTH> instead.');
                    context.player1.clickCard(context.elsaSnowQueen);

                    expect(context.elsaSnowQueen.getStrength()).toBe(strengthBefore + 3);
                    expect(context.potionOfMight).toBeInZone('discard');
                    expect(context.player1.exertedInkCount).toBe(1);
                });
            });

            describe('when targeting a Villain character', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            item: ['potion of might'],
                            character: ['yzma_scary beyond all reason'],
                            inkwell: 5
                        },
                        player2: {}
                    });
                });

                it('should give +4 strength to a Villain character', function () {
                    const { context } = contextRef;

                    const strengthBefore = context.yzmaScaryBeyondAllReason.getStrength();

                    context.player1.clickCard(context.potionOfMight);
                    context.player1.clickPrompt('[VILE CONCOCTION] 1 <INK_COST>, Banish this item — Chosen character gets +3 <STRENGTH> this turn. If a Villain character is chosen, they get +4 <STRENGTH> instead.');
                    context.player1.clickCard(context.yzmaScaryBeyondAllReason);

                    expect(context.yzmaScaryBeyondAllReason.getStrength()).toBe(strengthBefore + 4);
                    expect(context.potionOfMight).toBeInZone('discard');
                });
            });
        });
    });
});
