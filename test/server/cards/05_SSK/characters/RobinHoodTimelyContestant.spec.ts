describe('Robin Hood Timely Contestant', function () {
    integration(function (contextRef) {
        describe('[TAG ME IN!] For each 1 damage on opposing characters, you pay 1 less to play this character.', function () {
            describe('when opposing characters have no damage', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['robin hood_timely contestant'],
                            inkwell: 9
                        },
                        player2: {
                            character: ['basil_practiced detective']
                        }
                    });
                });

                it('should be playable at full cost (9 ink) with no damage on opposing characters', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.robinHoodTimelyContestant);
                    context.player1.clickPrompt('Play Robin Hood');

                    expect(context.robinHoodTimelyContestant).toBeInZone('character');
                });
            });

            describe('when opposing characters have damage', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['robin hood_timely contestant'],
                            inkwell: 6
                        },
                        player2: {
                            character: [
                                { card: 'basil_practiced detective', damage: 2 },
                                { card: 'elsa_snow queen', damage: 1 }
                            ]
                        }
                    });
                });

                it('should reduce cost by 1 per damage counter (3 total = 3 less, 9-3=6 ink needed)', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.robinHoodTimelyContestant);
                    context.player1.clickPrompt('Play Robin Hood');

                    expect(context.robinHoodTimelyContestant).toBeInZone('character');
                });
            });
        });
    });
});
