describe('Maleficent Formidable Queen', function () {
    integration(function (contextRef) {
        describe('[LISTEN WELL, ALL OF YOU] When you play this character, for each of your characters named Maleficent in play, return a chosen opposing character with cost 3 or less to their player\'s hand.', function () {
            describe('when one Maleficent is in play (including herself)', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['maleficent_formidable queen'],
                            inkwell: 10
                        },
                        player2: {
                            character: ['elsa_snow queen', 'yzma_scary beyond all reason']
                        }
                    });
                });

                it('should bounce 1 opposing card with cost 3 or less', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.maleficentFormidableQueen);
                    context.player1.clickPrompt('Play Maleficent');

                    // Elsa costs 3 (valid target), Yzma costs 6 (not valid)
                    expect(context.player1).not.toBeAbleToSelect(context.yzmaScaryBeyondAllReason);
                    context.player1.clickCard(context.elsaSnowQueen);
                    context.player1.clickPrompt('Done');

                    expect(context.elsaSnowQueen).toBeInZone('hand');
                    expect(context.yzmaScaryBeyondAllReason).toBeInZone('character');
                });
            });

            describe('when no opposing cards cost 3 or less', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['maleficent_formidable queen'],
                            inkwell: 10
                        },
                        player2: {
                            character: ['yzma_scary beyond all reason']
                        }
                    });
                });

                it('should have no valid targets and not prompt for selection', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.maleficentFormidableQueen);
                    context.player1.clickPrompt('Play Maleficent');

                    expect(context.maleficentFormidableQueen).toBeInZone('character');
                    expect(context.yzmaScaryBeyondAllReason).toBeInZone('character');
                });
            });
        });
    });
});
