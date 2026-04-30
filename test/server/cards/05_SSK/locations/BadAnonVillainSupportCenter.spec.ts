describe('Bad-Anon - Villain Support Center', function () {
    integration(function (contextRef) {
        describe("[THERE'S NO ONE I'D RATHER BE THAN ME] Villain characters gain \"<EXERT>, 3 <INK_COST> — Play a character with the same name as this character for free\" while here.", function () {
            describe('when a Villain character is at this location', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            location: [{
                                card: 'bad-anon_villain support center',
                                charactersIn: ['gaston_arrogant hunter']
                            }],
                            character: ['gaston_arrogant hunter'],
                            hand: ['gaston_scheming suitor'],
                            inkwell: 10
                        },
                        player2: {}
                    });
                });

                it('should grant the activated ability to the Villain character while at this location', function () {
                    const { context } = contextRef;

                    const inkBefore = context.player1.exertedInkCount;

                    // Gaston Arrogant Hunter should have the gained ability
                    context.player1.clickCard(context.gastonArrogantHunter);
                    expect(context.player1).toHaveEnabledPromptButton('<EXERT>, 3 <INK_COST> — Play a character with the same name as this character for free.');
                    context.player1.clickPrompt('<EXERT>, 3 <INK_COST> — Play a character with the same name as this character for free.');

                    // Target Gaston Scheming Suitor (same name "Gaston") in hand
                    context.player1.clickCard(context.gastonSchemingSuitor);

                    expect(context.gastonSchemingSuitor).toBeInZone('character');
                    expect(context.gastonArrogantHunter.exerted).toBe(true);
                    expect(context.player1.exertedInkCount).toBe(inkBefore + 3);
                });
            });

            describe('when a Villain character is NOT at this location', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            location: ['bad-anon_villain support center'],
                            character: ['gaston_arrogant hunter'],
                            hand: ['gaston_scheming suitor'],
                            inkwell: 10
                        },
                        player2: {}
                    });
                });

                it('should not grant the activated ability to characters not at this location', function () {
                    const { context } = contextRef;

                    // Gaston is NOT at the location — no gained ability
                    context.player1.clickCard(context.gastonArrogantHunter);
                    expect(context.player1).not.toHaveEnabledPromptButton('<EXERT>, 3 <INK_COST> — Play a character with the same name as this character for free.');
                    context.player1.clickPrompt('Cancel');
                });
            });
        });
    });
});
