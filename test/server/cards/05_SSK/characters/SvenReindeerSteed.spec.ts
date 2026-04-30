describe('Sven Reindeer Steed', function () {
    integration(function (contextRef) {
        describe('[REINDEER GAMES] When you play this character, you may ready chosen character. They can\'t quest or challenge for the rest of this turn.', function () {
            describe('when choosing to ready a character', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['sven_reindeer steed'],
                            character: [{ card: 'basil_practiced detective', exerted: true }],
                            inkwell: 4
                        },
                        player2: {
                            character: [{ card: 'elsa_snow queen', exerted: true }]
                        }
                    });
                });

                it('should ready chosen character and prevent questing or challenging', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.svenReindeerSteed);
                    context.player1.clickPrompt('Play Sven');

                    context.player1.clickCard(context.basilPracticedDetective);

                    expect(context.basilPracticedDetective.exerted).toBe(false);

                    // Basil has both restrictions — no actions available, so not selectable this turn
                    expect(context.player1).not.toBeAbleToSelectAllOf([context.basilPracticedDetective]);

                    // After restrictions expire (next turn), Basil can quest normally
                    context.player1.passAction();
                    context.player2.passAction();

                    context.player1.clickCard(context.basilPracticedDetective);
                    expect(context.player1).toHaveEnabledPromptButton('Quest');
                    context.player1.clickPrompt('Cancel');
                });
            });

            describe('when choosing not to ready any character', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['sven_reindeer steed'],
                            character: [{ card: 'basil_practiced detective', exerted: true }],
                            inkwell: 4
                        }
                    });
                });

                it('should allow choosing nothing', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.svenReindeerSteed);
                    context.player1.clickPrompt('Play Sven');

                    context.player1.clickPrompt('Choose nothing');

                    expect(context.basilPracticedDetective.exerted).toBe(true);
                    expect(context.svenReindeerSteed).toBeInZone('character');
                });
            });
        });
    });
});
