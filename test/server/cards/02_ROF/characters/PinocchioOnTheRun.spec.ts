describe('Pinocchio On The Run', function () {
    integration(function (contextRef) {
        describe('[LISTEN TO YOUR CONSCIENCE] When you play this character, you may return chosen character or item with cost 3 or less to their player\'s hand', function () {
            describe('when there are valid targets in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['pinocchio_on the run'],
                            character: ['doc_bold knight'],
                            inkwell: 5
                        },
                        player2: {
                            // yzma cost:6 > 3 — NOT a valid target
                            character: ['elsa_snow queen', 'yzma_scary beyond all reason']
                        }
                    });
                });

                it('should return a character with cost ≤ 3 to hand when selected', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.pinocchioOnTheRun);
                    context.player1.clickPrompt('Play Pinocchio');

                    context.player1.clickCard(context.docBoldKnight);

                    expect(context.docBoldKnight).toBeInZone('hand');
                });

                it('should NOT be able to select a character with cost > 3', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.pinocchioOnTheRun);
                    context.player1.clickPrompt('Play Pinocchio');

                    // yzma cost:6 > 3 — excluded from selection
                    expect(context.player1).not.toBeAbleToSelect(context.yzmaScaryBeyondAllReason);
                });

                it('should allow passing', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.pinocchioOnTheRun);
                    context.player1.clickPrompt('Play Pinocchio');

                    context.player1.clickPrompt('Pass');

                    expect(context.docBoldKnight).toBeInZone('character');
                });
            });

            describe('when there are valid item targets in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['pinocchio_on the run'],
                            item: ['lantern'],
                            inkwell: 5
                        },
                        player2: {}
                    });
                });

                it('should return an item with cost ≤ 3 to hand when selected', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.pinocchioOnTheRun);
                    context.player1.clickPrompt('Play Pinocchio');

                    context.player1.clickCard(context.lantern);

                    expect(context.lantern).toBeInZone('hand');
                });
            });
        });
    });
});
