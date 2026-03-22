describe('Belle Mechanic Extraordinaire', function () {
    integration(function (contextRef) {
        const threeItemsInDiscard = ['lantern', 'recovered page', 'belle\'s favorite book'];

        describe('[SALVAGE] discount only when using Shift (attachTargetCondition + playType)', function () {
            describe('normal play from hand', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['belle_mechanic extraordinaire'],
                            discard: threeItemsInDiscard,
                            inkwell: 8,
                            deck: ['mickey mouse_brave little tailor']
                        },
                        player2: {}
                    });
                });

                it('should not treat discard pile as a discount — 8 ready ink cannot pay cost 9 even with 3 items in discard', function () {
                    const { context } = contextRef;
                    context.player1.clickCard(context.belleMechanicExtraordinaire);

                    // If SALVAGE incorrectly applied here, adjusted cost would be 6 and this would be enabled.
                    expect(context.player1).not.toHaveEnabledPromptButton('Play Belle');
                });
            });

            describe('Shift play onto another Belle', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['belle_mechanic extraordinaire'],
                            character: ['belle_inventive engineer'],
                            discard: threeItemsInDiscard,
                            inkwell: 10,
                            deck: ['mickey mouse_brave little tailor']
                        },
                        player2: {}
                    });
                });

                it('should apply SALVAGE on Shift — pay 4 ink (Shift 7 minus 3 items), not 7', function () {
                    const { context } = contextRef;
                    const inkBefore = context.player1.player.readyInksCount;

                    context.player1.clickCard(context.belleMechanicExtraordinaire);
                    expect(context.player1).toHaveEnabledPromptButton('Play Belle with Shift');
                    context.player1.clickPrompt('Play Belle with Shift');
                    context.player1.clickCard(context.belleInventiveEngineer);

                    expect(context.belleMechanicExtraordinaire).toBeInZone('character');

                    expect(context.player1.player.readyInksCount).toBe(inkBefore - 4);
                });
            });
        });
    });
});
