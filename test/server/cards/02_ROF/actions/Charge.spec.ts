describe('Charge!', function () {
    integration(function (contextRef) {
        describe('[CHARGE!] chosen character gains Challenger +2 and Resist +2 this turn', function () {
            describe('Challenger +2 allows banishing a character that would otherwise survive', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['charge!'],
                            // alice STR 1 — without Challenger she deals 1 damage to Pete (WP 3, survives)
                            // with Challenger +2 she deals 3, banishing Pete (WP 3)
                            character: ['alice_savvy sailor'],
                            inkwell: 2
                        },
                        player2: {
                            character: [{ card: 'pete_games referee', exerted: true }]
                        }
                    });
                });

                it('should give Challenger +2 allowing the character to banish what it otherwise could not', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.charge);
                    context.player1.clickPrompt('Play Charge!');
                    context.player1.clickCard(context.aliceSavvySailor);

                    // Alice (STR 1 + Challenger 2 = 3) challenges Pete (WP 3) — Pete is banished
                    context.player1.clickCard(context.aliceSavvySailor);
                    context.player1.clickPrompt('Challenge');
                    context.player1.clickCard(context.peteGamesReferee);

                    expect(context.peteGamesReferee).toBeInZone('discard');
                });
            });

            describe('Resist +2 keyword is applied and expires at end of turn', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['charge!'],
                            character: ['alice_savvy sailor'],
                            inkwell: 2
                        },
                        player2: {
                            character: [{ card: 'pete_games referee', exerted: true }]
                        }
                    });
                });

                it('should give both Challenger and Resist keywords this turn', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.charge);
                    context.player1.clickPrompt('Play Charge!');
                    context.player1.clickCard(context.aliceSavvySailor);

                    expect(context.aliceSavvySailor.hasSomeKeyword('challenger')).toBeTrue();
                    expect(context.aliceSavvySailor.hasSomeKeyword('resist')).toBeTrue();
                });

                it('should remove Challenger and Resist at end of turn', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.charge);
                    context.player1.clickPrompt('Play Charge!');
                    context.player1.clickCard(context.aliceSavvySailor);

                    context.player1.passAction();

                    expect(context.aliceSavvySailor.hasSomeKeyword('challenger')).toBeFalse();
                    expect(context.aliceSavvySailor.hasSomeKeyword('resist')).toBeFalse();
                });
            });
        });
    });
});
