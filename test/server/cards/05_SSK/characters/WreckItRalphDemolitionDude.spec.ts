describe('Wreck-It Ralph Demolition Dude', function () {
    integration(function (contextRef) {
        describe('[REFRESHING BREAK] Whenever you ready this character, gain 1 lore for each 1 damage on him.', function () {
            describe('when readied with damage', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: [{ card: 'wreck-it ralph_demolition dude', exerted: true, damage: 3 }],
                            lore: 0
                        },
                        player2: {}
                    });
                });

                it('should gain lore equal to damage when readied at start of turn', function () {
                    const { context } = contextRef;

                    context.player1.passAction();
                    context.player2.passAction();

                    // Ralph is readied at the start of player1's next turn, gaining 3 lore
                    expect(context.player1.lore).toBe(3);
                    expect(context.wreckitRalphDemolitionDude.exerted).toBe(false);
                });
            });

            describe('when readied with no damage', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: [{ card: 'wreck-it ralph_demolition dude', exerted: true, damage: 0 }],
                            lore: 0
                        },
                        player2: {}
                    });
                });

                it('should gain no lore when readied without damage', function () {
                    const { context } = contextRef;

                    context.player1.passAction();
                    context.player2.passAction();

                    expect(context.player1.lore).toBe(0);
                });
            });
        });
    });
});
