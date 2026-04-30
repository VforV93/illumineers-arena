describe('Kenai Big Brother', function () {
    integration(function (contextRef) {
        describe('[BROTHERS FOREVER] While this character is exerted, your characters named Koda can\'t be challenged.', function () {
            describe('when Kenai is exerted', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: [
                                { card: 'kenai_big brother', exerted: true },
                                { card: 'koda_talkative cub', exerted: true }
                            ]
                        },
                        player2: {
                            character: ['basil_practiced detective']
                        }
                    });
                });

                it('should prevent Koda from being challenged when Kenai is exerted', function () {
                    const { context } = contextRef;

                    context.player1.passAction();

                    context.player2.clickCard(context.basilPracticedDetective);
                    context.player2.clickPrompt('Challenge');

                    expect(context.player2).not.toBeAbleToSelect(context.kodaTalkativeCub);
                });
            });

            describe('when Kenai is not exerted', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: [
                                'kenai_big brother',
                                { card: 'koda_talkative cub', exerted: true }
                            ]
                        },
                        player2: {
                            character: ['basil_practiced detective']
                        }
                    });
                });

                it('should allow Koda to be challenged when Kenai is not exerted', function () {
                    const { context } = contextRef;

                    context.player1.passAction();

                    context.player2.clickCard(context.basilPracticedDetective);
                    context.player2.clickPrompt('Challenge');

                    expect(context.player2).toBeAbleToSelect(context.kodaTalkativeCub);
                });
            });
        });
    });
});
