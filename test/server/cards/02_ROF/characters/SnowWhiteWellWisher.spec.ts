describe('Snow White Well Wisher', function () {
    integration(function (contextRef) {
        describe('[WISHES COME TRUE] Whenever this character quests, you may return a character card from your discard to your hand', function () {
            describe('when there is a character in discard', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['snow white_well wisher'],
                            discard: ['elsa_snow queen']
                        },
                        player2: {}
                    });
                });

                it('should return character from discard to hand when Trigger chosen', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.snowWhiteWellWisher);
                    context.player1.clickPrompt('Quest');

                    // Prompt shows ability text + [Pass] + discard choices (no separate Trigger button)
                    context.player1.clickCard(context.elsaSnowQueen);

                    expect(context.elsaSnowQueen).toBeInZone('hand');
                });

                it('should leave discard unchanged when Pass chosen', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.snowWhiteWellWisher);
                    context.player1.clickPrompt('Quest');

                    context.player1.clickPrompt('Pass');

                    expect(context.elsaSnowQueen).toBeInZone('discard');
                });
            });

            describe('when there is no character in discard', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['snow white_well wisher'],
                            discard: ['lantern']
                        },
                        player2: {}
                    });
                });

                it('should not prompt when no characters in discard', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.snowWhiteWellWisher);
                    context.player1.clickPrompt('Quest');

                    expect(context.snowWhiteWellWisher.exerted).toBe(true);
                    expect(context.player1).not.toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                });
            });
        });
    });
});
