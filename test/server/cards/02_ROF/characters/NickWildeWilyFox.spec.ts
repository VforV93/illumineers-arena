describe('Nick Wilde Wily Fox', function () {
    integration(function (contextRef) {
        describe('[IT\'S CALLED A HUSTLE] When you play this character, you may return an item card named Pawpsicle from your discard to your hand', function () {
            describe('when Pawpsicle is in discard', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['nick wilde_wily fox'],
                            discard: ['pawpsicle'],
                            inkwell: 4
                        },
                        player2: {}
                    });
                });

                it('should return Pawpsicle to hand when selected', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.nickWildeWilyFox);
                    context.player1.clickPrompt('Play Nick Wilde');

                    context.player1.clickCard(context.pawpsicle);

                    expect(context.pawpsicle).toBeInZone('hand');
                });

                it('should allow passing', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.nickWildeWilyFox);
                    context.player1.clickPrompt('Play Nick Wilde');

                    context.player1.clickPrompt('Choose nothing');

                    expect(context.pawpsicle).toBeInZone('discard');
                });
            });

            describe('when no Pawpsicle is in discard', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['nick wilde_wily fox'],
                            discard: ['lantern'],
                            inkwell: 4
                        },
                        player2: {}
                    });
                });

                it('should not prompt when no Pawpsicle in discard', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.nickWildeWilyFox);
                    context.player1.clickPrompt('Play Nick Wilde');

                    expect(context.nickWildeWilyFox).toBeInZone('character');
                    expect(context.lantern).toBeInZone('discard');
                });
            });
        });
    });
});
