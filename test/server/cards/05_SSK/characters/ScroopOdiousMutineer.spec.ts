describe('Scroop Odious Mutineer', function () {
    integration(function (contextRef) {
        describe('[DO SAY HELLO TO MR. ARROW] When you play this character, you may pay 3 to banish chosen damaged character.', function () {
            describe('when choosing to pay 3 and banish a damaged character', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['scroop_odious mutineer'],
                            inkwell: 6
                        },
                        player2: {
                            character: [{ card: 'elsa_snow queen', damage: 1 }]
                        }
                    });
                });

                it('should banish chosen damaged character after paying 3', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.scroopOdiousMutineer);
                    context.player1.clickPrompt('Play Scroop');

                    context.player1.clickPrompt('Trigger');

                    context.player1.clickCard(context.elsaSnowQueen);

                    expect(context.elsaSnowQueen).toBeInZone('discard');
                    expect(context.scroopOdiousMutineer).toBeInZone('character');
                });
            });

            describe('when choosing not to pay 3', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['scroop_odious mutineer'],
                            inkwell: 6
                        },
                        player2: {
                            character: [{ card: 'elsa_snow queen', damage: 1 }]
                        }
                    });
                });

                it('should not banish any character when ability is declined', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.scroopOdiousMutineer);
                    context.player1.clickPrompt('Play Scroop');

                    context.player1.clickPrompt('Pass');

                    expect(context.elsaSnowQueen).toBeInZone('character');
                    expect(context.scroopOdiousMutineer).toBeInZone('character');
                });
            });
        });
    });
});
