describe('Madam Mim Fox', function () {
    integration(function (contextRef) {
        describe('[CHASING THE RABBIT] When you play this character, banish her or return another chosen character of yours to your hand', function () {
            describe('when another character is in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['madam mim_fox'],
                            character: ['elsa_snow queen'],
                            inkwell: 3
                        },
                        player2: {}
                    });
                });

                it('should return chosen character to hand when selected (Madam Mim stays)', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.madamMimFox);
                    context.player1.clickPrompt('Play Madam Mim');

                    context.player1.clickCard(context.elsaSnowQueen);

                    expect(context.elsaSnowQueen).toBeInZone('hand');
                    expect(context.madamMimFox).toBeInZone('character');
                });

                it('should banish herself when no character is chosen', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.madamMimFox);
                    context.player1.clickPrompt('Play Madam Mim');

                    context.player1.clickPrompt('Choose nothing');

                    expect(context.madamMimFox).toBeInZone('discard');
                    expect(context.elsaSnowQueen).toBeInZone('character');
                });
            });

            describe('when no other characters are in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['madam mim_fox'],
                            inkwell: 3
                        },
                        player2: {}
                    });
                });

                it('should banish herself when no other characters are available', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.madamMimFox);
                    context.player1.clickPrompt('Play Madam Mim');

                    expect(context.madamMimFox).toBeInZone('discard');
                });
            });
        });
    });
});
