describe('Fix-It Felix, Jr. Delighted Sightseer', function () {
    integration(function (contextRef) {
        describe('[OH, MY LAND!] When you play this character, if you have a location in play, draw a card.', function () {
            describe('when player has a location in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['fix-it felix, jr._delighted sightseer'],
                            location: ['sherwood forest_outlaw hideaway'],
                            deck: ['elsa_snow queen', 'yzma_scary beyond all reason'],
                            inkwell: 5
                        },
                        player2: {}
                    });
                });

                it('should draw a card when a location is in play', function () {
                    const { context } = contextRef;

                    const initialHandSize = context.player1.hand.length;

                    context.player1.clickCard(context.fixitFelixJrDelightedSightseer);
                    context.player1.clickPrompt('Play Fix-It Felix, Jr.');

                    // Felix leaves hand (-1) + draw (+1) = same as initial
                    expect(context.player1.hand.length).toBe(initialHandSize);
                    expect(context.fixitFelixJrDelightedSightseer).toBeInZone('character');
                });
            });

            describe('when player has no location in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['fix-it felix, jr._delighted sightseer'],
                            inkwell: 5
                        },
                        player2: {}
                    });
                });

                it('should not draw when no location in play', function () {
                    const { context } = contextRef;

                    const initialHandSize = context.player1.hand.length;

                    context.player1.clickCard(context.fixitFelixJrDelightedSightseer);
                    context.player1.clickPrompt('Play Fix-It Felix, Jr.');

                    // Felix leaves hand (-1), no draw
                    expect(context.player1.hand.length).toBe(initialHandSize - 1);
                });
            });
        });
    });
});
