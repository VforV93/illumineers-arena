describe('The Underworld River Styx', function () {
    integration(function (contextRef) {
        describe('[SAVE A SOUL] Whenever a character quests while here, you may pay 3 to return a character card from your discard to your hand', function () {
            describe('when a character in discard is available', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['elsa_snow queen'],
                            location: [{ card: 'the underworld_river styx', charactersIn: ['elsa_snow queen'] }],
                            discard: ['doc_bold knight'],
                            inkwell: 3
                        },
                        player2: {}
                    });
                });

                it('should return chosen discard character to hand when Trigger chosen and cost paid', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.elsaSnowQueen);
                    context.player1.clickPrompt('Quest');

                    // Prompt shows ability text + [Pass] + discard card choices; click card to accept
                    context.player1.clickCard(context.docBoldKnight);

                    expect(context.docBoldKnight).toBeInZone('hand');
                    expect(context.player1.exertedInkCount).toBe(3);
                });

                it('should leave discard character in discard when Pass chosen', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.elsaSnowQueen);
                    context.player1.clickPrompt('Quest');

                    context.player1.clickPrompt('Pass');

                    expect(context.docBoldKnight).toBeInZone('discard');
                    expect(context.player1.exertedInkCount).toBe(0);
                });
            });
        });
    });
});
