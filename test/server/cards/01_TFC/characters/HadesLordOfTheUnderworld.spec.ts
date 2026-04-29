describe('Hades Lord Of The Underworld', function () {
    integration(function (contextRef) {
        describe('[WELL OF SOULS] When played, return a character card from your discard to your hand', function () {
            describe('when there is a character in discard', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['hades_lord of the underworld'],
                            discard: ['pete_games referee'],
                            inkwell: 4
                        },
                        player2: {}
                    });
                });

                it('should return the character card from discard to hand (mandatory)', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.hadesLordOfTheUnderworld);
                    context.player1.clickPrompt('Play Hades');

                    // Mandatory — goes straight to target selection, no Pass option
                    expect(context.player1).toBeAbleToSelectExactly([context.peteGamesReferee]);
                    context.player1.clickCard(context.peteGamesReferee);

                    expect(context.peteGamesReferee).toBeInZone('hand');
                    expect(context.hadesLordOfTheUnderworld).toBeInZone('character');
                });

                it('should not offer a Pass option since the ability is mandatory', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.hadesLordOfTheUnderworld);
                    context.player1.clickPrompt('Play Hades');

                    expect(context.player1).not.toHaveEnabledPromptButtons(['Pass']);
                });
            });

            describe('when there is no character in discard', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['hades_lord of the underworld'],
                            discard: ['be our guest'],
                            inkwell: 4
                        },
                        player2: {}
                    });
                });

                it('should not prompt for target when no character is in discard', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.hadesLordOfTheUnderworld);
                    context.player1.clickPrompt('Play Hades');

                    // Ability fizzles — Hades enters play with no target prompt
                    expect(context.hadesLordOfTheUnderworld).toBeInZone('character');
                    expect(context.beOurGuest).toBeInZone('discard');
                });
            });
        });
    });
});
