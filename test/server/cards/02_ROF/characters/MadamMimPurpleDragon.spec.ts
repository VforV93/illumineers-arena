describe('Madam Mim Purple Dragon', function () {
    integration(function (contextRef) {
        describe('[I WIN, I WIN!] When you play this character, banish her or return up to 2 chosen characters of yours to your hand', function () {
            describe('when two other characters are in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['madam mim_purple dragon'],
                            character: ['elsa_snow queen', 'doc_bold knight'],
                            inkwell: 7
                        },
                        player2: {}
                    });
                });

                it('should return 2 chosen characters to hand when both selected', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.madamMimPurpleDragon);
                    context.player1.clickPrompt('Play Madam Mim');

                    context.player1.clickCard(context.elsaSnowQueen);
                    context.player1.clickCard(context.docBoldKnight);
                    context.player1.clickPrompt('Done');

                    expect(context.elsaSnowQueen).toBeInZone('hand');
                    expect(context.docBoldKnight).toBeInZone('hand');
                    expect(context.madamMimPurpleDragon).toBeInZone('character');
                });

                it('should return 1 character when only 1 is selected', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.madamMimPurpleDragon);
                    context.player1.clickPrompt('Play Madam Mim');

                    context.player1.clickCard(context.elsaSnowQueen);
                    context.player1.clickPrompt('Done');

                    expect(context.elsaSnowQueen).toBeInZone('hand');
                    expect(context.docBoldKnight).toBeInZone('character');
                    expect(context.madamMimPurpleDragon).toBeInZone('character');
                });

                it('should banish herself when no characters chosen', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.madamMimPurpleDragon);
                    context.player1.clickPrompt('Play Madam Mim');

                    context.player1.clickPrompt('Choose nothing');

                    expect(context.madamMimPurpleDragon).toBeInZone('discard');
                    expect(context.elsaSnowQueen).toBeInZone('character');
                    expect(context.docBoldKnight).toBeInZone('character');
                });
            });
        });
    });
});
