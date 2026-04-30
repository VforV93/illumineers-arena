describe('Happy Lively Knight', function () {
    integration(function (contextRef) {
        describe('[BURST OF SPEED] During your turn, this character gains Evasive.', function () {
            describe('during the controller\'s turn', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['happy_lively knight']
                        },
                        player2: {
                            character: [{ card: 'ariel_adventurous collector', exerted: true }]
                        }
                    });
                });

                it('should be able to challenge Evasive characters', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.happyLivelyKnight);
                    context.player1.clickPrompt('Challenge');

                    // Happy has Evasive during player1's turn → can challenge Evasive Ariel
                    expect(context.player1).toBeAbleToSelect(context.arielAdventurousCollector);
                });
            });

            describe('during the opponent\'s turn', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: [{ card: 'happy_lively knight', exerted: true }]
                        },
                        player2: {
                            character: ['elsa_snow queen']
                        }
                    });
                });

                it('should not have Evasive and can be challenged by non-Evasive characters', function () {
                    const { context } = contextRef;

                    context.player1.passAction();

                    context.player2.clickCard(context.elsaSnowQueen);
                    context.player2.clickPrompt('Challenge');

                    // Happy does not have Evasive on player2's turn → Elsa (non-Evasive) can challenge
                    expect(context.player2).toBeAbleToSelect(context.happyLivelyKnight);
                });
            });
        });
    });
});
