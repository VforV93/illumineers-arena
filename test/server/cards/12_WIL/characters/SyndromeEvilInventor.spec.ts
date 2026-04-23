describe('Syndrome Evil Inventor', function () {
    integration(function (contextRef) {
        describe('[Alert] - can challenge Evasive characters', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['syndrome_evil inventor']
                    },
                    player2: {
                        character: [{ card: 'bashful_riding the rails', exerted: true }]
                    }
                });
            });

            it('should have the Alert keyword', function () {
                const { context } = contextRef;
                expect(context.syndromeEvilInventor.hasSomeKeyword('alert')).toBeTrue();
            });

            it('should be able to challenge an Evasive character', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.syndromeEvilInventor);
                expect(context.player1).toHaveEnabledPromptButton('Challenge');
                context.player1.clickPrompt('Challenge');
                expect(context.player1).toBeAbleToSelect(context.bashfulRidingTheRails);
            });
        });
    });
});
