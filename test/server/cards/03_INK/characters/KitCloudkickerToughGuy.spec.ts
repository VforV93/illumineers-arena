describe('Kit Cloudkicker Tough Guy', function () {
    integration(function (contextRef) {
        describe('[SKYSURFING] When you play this character, you may return chosen opposing character with 2 or less <STRENGTH> to their player\'s hand', function () {
            describe('when opponent has a character with 2 or less strength', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['kit cloudkicker_tough guy'],
                            inkwell: 3
                        },
                        player2: {
                            // elsa S:2 ≤2 is valid; yzma S:4 >2 is not
                            character: ['elsa_snow queen', 'yzma_scary beyond all reason']
                        }
                    });
                });

                it('should return chosen opposing character with 2 or less strength to hand', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.kitCloudkickerToughGuy);
                    context.player1.clickPrompt('Play Kit Cloudkicker');

                    // Only elsa (S:2) is targetable; yzma (S:4) is excluded
                    expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen]);
                    context.player1.clickCard(context.elsaSnowQueen);

                    expect(context.elsaSnowQueen).toBeInZone('hand');
                    expect(context.yzmaScaryBeyondAllReason).toBeInZone('character');
                    expect(context.kitCloudkickerToughGuy).toBeInZone('character');
                });

                it('should allow passing without returning any character', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.kitCloudkickerToughGuy);
                    context.player1.clickPrompt('Play Kit Cloudkicker');

                    context.player1.clickPrompt('Choose nothing');

                    expect(context.elsaSnowQueen).toBeInZone('character');
                    expect(context.yzmaScaryBeyondAllReason).toBeInZone('character');
                });
            });

            describe('when opponent has no characters with 2 or less strength', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['kit cloudkicker_tough guy'],
                            inkwell: 3
                        },
                        player2: {
                            character: ['yzma_scary beyond all reason']  // S:4 >2
                        }
                    });
                });

                it('should not show a selection prompt when no valid targets exist', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.kitCloudkickerToughGuy);
                    context.player1.clickPrompt('Play Kit Cloudkicker');

                    // No valid targets → no selection prompt, ability auto-passes
                    expect(context.yzmaScaryBeyondAllReason).toBeInZone('character');
                    expect(context.kitCloudkickerToughGuy).toBeInZone('character');
                });
            });
        });
    });
});
