describe('The Prince Searching for His Love', function () {
    integration(function (contextRef) {
        describe('enters play correctly', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['the prince_searching for his love'],
                        inkwell: 1
                    },
                    player2: {}
                });
            });

            it('should enter play with correct stats', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.thePrinceSearchingForHisLove);
                context.player1.clickPrompt('Play The Prince');

                expect(context.thePrinceSearchingForHisLove).toBeInZone('character');
                expect(context.thePrinceSearchingForHisLove.getStrength()).toBe(0);
                expect(context.thePrinceSearchingForHisLove.getWillpower()).toBe(2);
            });
        });
    });
});
