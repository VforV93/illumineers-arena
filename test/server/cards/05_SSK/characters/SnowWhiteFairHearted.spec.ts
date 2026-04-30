describe('Snow White Fair-Hearted', function () {
    integration(function (contextRef) {
        describe('[NATURAL LEADER] This character gains Resist +1 for each other Knight character you have in play.', function () {
            describe('when no other Knight characters are in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['snow white_fair-hearted']
                        },
                        player2: {}
                    });
                });

                it('should have no Resist when no other Knights are in play', function () {
                    const { context } = contextRef;

                    expect(context.snowWhiteFairhearted.hasSomeKeyword('resist')).toBeFalse();
                });
            });

            describe('when 2 other Knight characters are in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: [
                                { card: 'snow white_fair-hearted', exerted: true },
                                'doc_bold knight',
                                'grumpy_skeptical knight'
                            ]
                        },
                        player2: {
                            character: ['yzma_scary beyond all reason']
                        }
                    });
                });

                it('should gain Resist +2 with 2 other Knights in play', function () {
                    const { context } = contextRef;

                    context.player1.passAction();

                    // Snow White has Resist +2 (2 other Knights)
                    // Yzma S=4 challenges Snow White (W=5).
                    // Without Resist: 4 damage. With Resist +2: 4-2=2 damage → Snow White survives (2 < 5)
                    context.player2.clickCard(context.yzmaScaryBeyondAllReason);
                    context.player2.clickPrompt('Challenge');
                    context.player2.clickCard(context.snowWhiteFairhearted);

                    expect(context.snowWhiteFairhearted).toBeInZone('character');
                    expect(context.snowWhiteFairhearted.damage).toBe(2);
                });
            });
        });
    });
});
