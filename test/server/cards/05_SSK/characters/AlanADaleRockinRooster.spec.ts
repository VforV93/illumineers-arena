describe('Alan-A-Dale Rockin\' Rooster', function () {
    integration(function (contextRef) {
        describe('[FAN FAVORITE] Whenever you play a song, gain 1 lore.', function () {
            describe('when a song is played', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['alan-a-dale_rockin\' rooster'],
                            hand: ['ever as before'],
                            inkwell: 2
                        },
                        player2: {}
                    });
                });

                it('should gain 1 lore when a song is played', function () {
                    const { context } = contextRef;

                    expect(context.player1.lore).toBe(0);

                    context.player1.clickCard(context.everAsBefore);
                    context.player1.clickPrompt('Play Ever As Before');

                    expect(context.player1.lore).toBe(1);
                });
            });

            describe('when a non-song card is played', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['alan-a-dale_rockin\' rooster'],
                            hand: ['elsa_snow queen'],
                            inkwell: 5
                        },
                        player2: {}
                    });
                });

                it('should not gain lore when a non-song is played', function () {
                    const { context } = contextRef;

                    expect(context.player1.lore).toBe(0);

                    context.player1.clickCard(context.elsaSnowQueen);
                    context.player1.clickPrompt('Play Elsa');

                    expect(context.player1.lore).toBe(0);
                });
            });
        });
    });
});
