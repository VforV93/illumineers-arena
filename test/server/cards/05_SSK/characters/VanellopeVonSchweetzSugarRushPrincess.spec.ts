describe('Vanellope Von Schweetz Sugar Rush Princess', function () {
    integration(function (contextRef) {
        describe('[I HEREBY DECREE] Whenever you play another Princess character, all opposing characters get -1 Strength until the start of your next turn.', function () {
            describe('when a Princess character is played', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['namaari_resolute daughter'],
                            character: ['vanellope von schweetz_sugar rush princess'],
                            inkwell: 10
                        },
                        player2: {
                            character: ['elsa_snow queen']
                        }
                    });
                });

                it('should give all opposing characters -1 Strength when a Princess is played', function () {
                    const { context } = contextRef;

                    const initialStrength = context.elsaSnowQueen.getStrength();

                    // Namaari is a Princess
                    context.player1.clickCard(context.namaariResoluteDaughter);
                    context.player1.clickPrompt('Play Namaari');

                    expect(context.elsaSnowQueen.getStrength()).toBe(initialStrength - 1);
                });

                it('should restore strength at start of next turn', function () {
                    const { context } = contextRef;

                    const initialStrength = context.elsaSnowQueen.getStrength();

                    context.player1.clickCard(context.namaariResoluteDaughter);
                    context.player1.clickPrompt('Play Namaari');

                    expect(context.elsaSnowQueen.getStrength()).toBe(initialStrength - 1);

                    context.player1.passAction();
                    context.player2.passAction();

                    expect(context.elsaSnowQueen.getStrength()).toBe(initialStrength);
                });
            });

            describe('when a non-Princess character is played', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['basil_practiced detective'],
                            character: ['vanellope von schweetz_sugar rush princess'],
                            inkwell: 3
                        },
                        player2: {
                            character: ['elsa_snow queen']
                        }
                    });
                });

                it('should not affect opposing characters when a non-Princess is played', function () {
                    const { context } = contextRef;

                    const initialStrength = context.elsaSnowQueen.getStrength();

                    context.player1.clickCard(context.basilPracticedDetective);
                    context.player1.clickPrompt('Play Basil');

                    expect(context.elsaSnowQueen.getStrength()).toBe(initialStrength);
                });
            });
        });
    });
});
