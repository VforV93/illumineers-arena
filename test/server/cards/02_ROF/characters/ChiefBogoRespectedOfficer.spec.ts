describe('Chief Bogo Respected Officer', function () {
    integration(function (contextRef) {
        describe('[INSUBORDINATION!] Whenever you play a Floodborn character, deal 1 damage to each opposing character', function () {
            describe('when a Floodborn character is played', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['chief bogo_respected officer'],
                            hand: ['kit cloudkicker_navigator'],
                            inkwell: 10
                        },
                        player2: {
                            character: ['elsa_snow queen', 'doc_bold knight']
                        }
                    });
                });

                it('should deal 1 damage to each opposing character when a Floodborn character is played', function () {
                    const { context } = contextRef;

                    expect(context.elsaSnowQueen.damage).toBe(0);
                    expect(context.docBoldKnight.damage).toBe(0);

                    context.player1.clickCard(context.kitCloudkickerNavigator);
                    context.player1.clickPrompt('Play Kit Cloudkicker');

                    expect(context.elsaSnowQueen.damage).toBe(1);
                    expect(context.docBoldKnight.damage).toBe(1);
                    expect(context.chiefBogoRespectedOfficer.damage).toBe(0);
                });
            });

            describe('when a non-Floodborn character is played', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['chief bogo_respected officer'],
                            hand: ['elsa_snow queen'],
                            inkwell: 10
                        },
                        player2: {
                            character: ['doc_bold knight']
                        }
                    });
                });

                it('should not deal damage when a non-Floodborn character is played', function () {
                    const { context } = contextRef;

                    // Elsa is Dreamborn, not Floodborn
                    context.player1.clickCard(context.elsaSnowQueen);
                    context.player1.clickPrompt('Play Elsa');

                    expect(context.docBoldKnight.damage).toBe(0);
                });
            });
        });
    });
});
