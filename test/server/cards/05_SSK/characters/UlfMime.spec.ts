describe('Ulf Mime', function () {
    integration(function (contextRef) {
        describe('[SILENT PERFORMANCE] This character can\'t exert to sing songs.', function () {
            describe('when Ulf is the only potential singer and there is no inkwell', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['we know the way'],
                            character: ['ulf_mime'],
                            inkwell: 0
                        }
                    });
                });

                it('should not allow Ulf to sing a song', function () {
                    const { context } = contextRef;

                    // Ulf (cost=4) >= song cost (3), so normally Ulf could sing
                    // But the restriction prevents it
                    context.player1.clickCard(context.weKnowTheWay);
                    expect(context.player1).not.toHaveEnabledPromptButton('Play We Know the Way (Sing)');
                    context.player1.clickPrompt('Cancel');
                });
            });

            describe('when the song can be paid with inkwell', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['we know the way'],
                            character: ['ulf_mime'],
                            inkwell: 3
                        }
                    });
                });

                it('should still allow playing the song via inkwell', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.weKnowTheWay);
                    context.player1.clickPrompt('Play We Know the Way');

                    expect(context.weKnowTheWay).toBeInZone('discard');
                });
            });
        });
    });
});
