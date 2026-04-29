describe('Cruella De Vil Miserable As Usual', function () {
    integration(function (contextRef) {
        describe('[YOU\'LL BE SORRY!] When this character is challenged and banished, you may return chosen character to their player\'s hand', function () {
            describe('when Cruella is banished in a challenge', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            // cruella W:3 → yzma S:4 banishes her
                            character: [
                                { card: 'cruella de vil_miserable as usual', exerted: true },
                                'elsa_snow queen'
                            ]
                        },
                        player2: {
                            character: ['yzma_scary beyond all reason']
                        }
                    });
                });

                it('should return chosen character to hand when trigger fires and card is selected', function () {
                    const { context } = contextRef;

                    context.player1.passAction();

                    context.player2.clickCard(context.yzmaScaryBeyondAllReason);
                    context.player2.clickPrompt('Challenge');
                    context.player2.clickCard(context.cruellaDeVilMiserableAsUsual);

                    expect(context.cruellaDeVilMiserableAsUsual).toBeInZone('discard');

                    // Prompt shows ability text + [Pass] + character choices (no separate Trigger button)
                    context.player1.clickCard(context.elsaSnowQueen);

                    expect(context.elsaSnowQueen).toBeInZone('hand');
                });

                it('should leave characters in play when Choose nothing is chosen', function () {
                    const { context } = contextRef;

                    context.player1.passAction();

                    context.player2.clickCard(context.yzmaScaryBeyondAllReason);
                    context.player2.clickPrompt('Challenge');
                    context.player2.clickCard(context.cruellaDeVilMiserableAsUsual);

                    context.player1.clickPrompt('Choose nothing');

                    expect(context.elsaSnowQueen).toBeInZone('character');
                });
            });
        });
    });
});
