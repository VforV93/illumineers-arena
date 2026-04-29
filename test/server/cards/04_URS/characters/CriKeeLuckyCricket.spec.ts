describe('Cri-Kee Lucky Cricket', function () {
    integration(function (contextRef) {
        describe('[SPREADING GOOD FORTUNE] when played, your other characters get +3 this turn', function () {
            describe('when player has other characters in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['cri-kee_lucky cricket'],
                            character: ['elsa_snow queen', 'pete_games referee'],
                            inkwell: 5
                        },
                        player2: {
                            character: ['alice_savvy sailor']
                        }
                    });
                });

                it('should give all own other characters +3 strength when played', function () {
                    const { context } = contextRef;

                    const elsaStrengthBefore = context.elsaSnowQueen.getStrength();
                    const peteStrengthBefore = context.peteGamesReferee.getStrength();
                    const aliceStrengthBefore = context.aliceSavvySailor.getStrength();

                    context.player1.clickCard(context.crikeeLuckyCricket);
                    context.player1.clickPrompt('Play Cri-Kee');

                    // Own characters get +3
                    expect(context.elsaSnowQueen.getStrength()).toBe(elsaStrengthBefore + 3);
                    expect(context.peteGamesReferee.getStrength()).toBe(peteStrengthBefore + 3);

                    // Cri-Kee itself does not get the buff
                    expect(context.crikeeLuckyCricket.getStrength()).toBe(3);

                    // Opponent's character is not affected
                    expect(context.aliceSavvySailor.getStrength()).toBe(aliceStrengthBefore);
                });

                it('should restore strength at end of turn', function () {
                    const { context } = contextRef;

                    const elsaStrengthBefore = context.elsaSnowQueen.getStrength();

                    context.player1.clickCard(context.crikeeLuckyCricket);
                    context.player1.clickPrompt('Play Cri-Kee');

                    expect(context.elsaSnowQueen.getStrength()).toBe(elsaStrengthBefore + 3);

                    context.player1.passAction();

                    expect(context.elsaSnowQueen.getStrength()).toBe(elsaStrengthBefore);
                });
            });

            describe('when player has no other characters in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['cri-kee_lucky cricket'],
                            inkwell: 5
                        },
                        player2: {}
                    });
                });

                it('should still play successfully with no other characters to buff', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.crikeeLuckyCricket);
                    context.player1.clickPrompt('Play Cri-Kee');

                    expect(context.crikeeLuckyCricket).toBeInZone('character');
                    expect(context.player1).toHaveEnabledPromptButton('Pass');
                });
            });
        });
    });
});
