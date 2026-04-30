describe('Scar Betrayer', function () {
    integration(function (contextRef) {
        describe('[LONG LIVE THE KING] When you play this character, you may banish chosen character named Mufasa.', function () {
            describe('when Mufasa is in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['scar_betrayer'],
                            inkwell: 6
                        },
                        player2: {
                            character: ['mufasa_ruler of pride rock']
                        }
                    });
                });

                it('should banish chosen Mufasa character', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.scarBetrayer);
                    context.player1.clickPrompt('Play Scar');

                    context.player1.clickCard(context.mufasaRulerOfPrideRock);

                    expect(context.mufasaRulerOfPrideRock).toBeInZone('discard');
                    expect(context.scarBetrayer).toBeInZone('character');
                });

                it('should allow choosing nothing', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.scarBetrayer);
                    context.player1.clickPrompt('Play Scar');

                    context.player1.clickPrompt('Choose nothing');

                    expect(context.mufasaRulerOfPrideRock).toBeInZone('character');
                    expect(context.scarBetrayer).toBeInZone('character');
                });
            });

            describe('when no Mufasa is in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['scar_betrayer'],
                            inkwell: 6
                        },
                        player2: {
                            character: ['elsa_snow queen']
                        }
                    });
                });

                it('should not prompt when no Mufasa in play', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.scarBetrayer);
                    context.player1.clickPrompt('Play Scar');

                    expect(context.scarBetrayer).toBeInZone('character');
                    expect(context.elsaSnowQueen).toBeInZone('character');
                });
            });
        });
    });
});
