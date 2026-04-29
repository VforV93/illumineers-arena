describe('Pete Born to Cheat', function () {
    integration(function (contextRef) {
        describe('[I CLOBBER YOU!] Whenever this character quests while he has 5 or more <STRENGTH>, return chosen character with 2 or less <STRENGTH> to their player\'s hand', function () {
            describe('when Pete has 5 or more strength', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            // Pete base S:2; cri-kee gives +3 STR to other chars → Pete S:5
                            hand: ['cri-kee_lucky cricket'],
                            character: ['pete_born to cheat'],
                            inkwell: 5
                        },
                        player2: {
                            // elsa S:2 ≤2 targetable; yzma S:4 >2 not targetable
                            character: ['elsa_snow queen', 'yzma_scary beyond all reason']
                        }
                    });
                });

                it('should trigger and return chosen character with 2 or less strength to hand', function () {
                    const { context } = contextRef;

                    // Play cri-kee: other chars (Pete) get +3 STR this turn → Pete S:2+3=5
                    context.player1.clickCard(context.crikeeLuckyCricket);
                    context.player1.clickPrompt('Play Cri-Kee');

                    expect(context.peteBornToCheat.getStrength()).toBe(5);

                    // Pete quests with S:5 ≥5 → trigger fires (non-optional, goes directly to selection)
                    context.player1.clickCard(context.peteBornToCheat);
                    context.player1.clickPrompt('Quest');

                    // Only elsa (S:2) is targetable; yzma (S:4) is excluded
                    expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen]);
                    context.player1.clickCard(context.elsaSnowQueen);

                    expect(context.elsaSnowQueen).toBeInZone('hand');
                    expect(context.yzmaScaryBeyondAllReason).toBeInZone('character');
                });
            });

            describe('when Pete has less than 5 strength', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['pete_born to cheat']  // base S:2 < 5
                        },
                        player2: {
                            character: ['elsa_snow queen']
                        }
                    });
                });

                it('should not trigger when Pete has less than 5 strength', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.peteBornToCheat);
                    context.player1.clickPrompt('Quest');

                    // No trigger — elsa stays in character zone
                    expect(context.elsaSnowQueen).toBeInZone('character');
                });
            });
        });
    });
});
