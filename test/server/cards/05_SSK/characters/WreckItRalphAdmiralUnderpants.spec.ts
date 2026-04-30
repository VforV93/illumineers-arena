describe('Wreck-It Ralph Admiral Underpants', function () {
    integration(function (contextRef) {
        describe('[I\'VE GOT THE COOLEST FRIEND] When you play this character, return a character from your discard to your hand. If that card is a Princess, gain 2 lore.', function () {
            describe('when returning a Princess character', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['wreck-it ralph_admiral underpants'],
                            discard: ['rapunzel_sunshine'],  // Princess subtype
                            lore: 0,
                            inkwell: 10
                        },
                        player2: {}
                    });
                });

                it('should return the character to hand and gain 2 lore if Princess', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.wreckitRalphAdmiralUnderpants);
                    context.player1.clickPrompt('Play Wreck-It Ralph');

                    // Select Elsa from discard
                    expect(context.player1).toBeAbleToSelectExactly([context.rapunzelSunshine]);
                    context.player1.clickCard(context.rapunzelSunshine);

                    expect(context.rapunzelSunshine).toBeInZone('hand');
                    expect(context.player1.lore).toBe(2);
                });
            });

            describe('when returning a non-Princess character', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['wreck-it ralph_admiral underpants'],
                            discard: ['pete_born to cheat'],
                            lore: 0,
                            inkwell: 10
                        },
                        player2: {}
                    });
                });

                it('should return the character to hand without gaining lore', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.wreckitRalphAdmiralUnderpants);
                    context.player1.clickPrompt('Play Wreck-It Ralph');

                    expect(context.player1).toBeAbleToSelectExactly([context.peteBornToCheat]);
                    context.player1.clickCard(context.peteBornToCheat);

                    expect(context.peteBornToCheat).toBeInZone('hand');
                    expect(context.player1.lore).toBe(0);
                });
            });
        });
    });
});
