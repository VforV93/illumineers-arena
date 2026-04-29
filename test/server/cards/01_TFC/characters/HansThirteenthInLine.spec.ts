describe('Hans Thirteenth in Line', function () {
    integration(function (contextRef) {
        describe('[STAGE A LITTLE ACCIDENT] Whenever this character quests, you may deal 1 damage to chosen character', function () {
            describe('when triggering the ability after questing', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['hans_thirteenth in line']
                        },
                        player2: {
                            character: ['elsa_snow queen']
                        }
                    });
                });

                it('should deal 1 damage to chosen character when ability is triggered', function () {
                    const { context } = contextRef;

                    expect(context.elsaSnowQueen.damage).toBe(0);

                    context.player1.clickCard(context.hansThirteenthInLine);
                    context.player1.clickPrompt('Quest');

                    // Optional questing ability — goes straight to target selection
                    context.player1.clickCard(context.elsaSnowQueen);

                    expect(context.elsaSnowQueen.damage).toBe(1);
                    expect(context.hansThirteenthInLine.exerted).toBe(true);
                });

                it('should not deal damage when ability is passed', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.hansThirteenthInLine);
                    context.player1.clickPrompt('Quest');

                    context.player1.clickPrompt('Choose nothing');

                    expect(context.elsaSnowQueen.damage).toBe(0);
                });
            });

            describe('when targeting own character', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['hans_thirteenth in line', 'elsa_snow queen']
                        },
                        player2: {}
                    });
                });

                it('should be able to target own characters', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.hansThirteenthInLine);
                    context.player1.clickPrompt('Quest');

                    expect(context.player1).toBeAbleToSelect(context.elsaSnowQueen);
                    context.player1.clickCard(context.elsaSnowQueen);

                    expect(context.elsaSnowQueen.damage).toBe(1);
                });
            });
        });
    });
});
