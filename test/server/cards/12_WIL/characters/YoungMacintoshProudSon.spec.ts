describe('Young Macintosh Proud Son', function () {
    integration(function (contextRef) {
        describe('enters play correctly', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['young macintosh_proud son'],
                        inkwell: 3
                    },
                    player2: {}
                });
            });

            it('should enter play with correct stats', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.youngMacintoshProudSon);
                context.player1.clickPrompt('Play Young Macintosh');

                expect(context.youngMacintoshProudSon).toBeInZone('character');
                expect(context.youngMacintoshProudSon.getStrength()).toBe(4);
                expect(context.youngMacintoshProudSon.getWillpower()).toBe(2);
            });
        });
    });
});
