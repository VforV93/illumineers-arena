describe('Happy Joyful Adventurer', function () {
    integration(function (contextRef) {
        describe('enters play correctly', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['happy_joyful adventurer'],
                        inkwell: 2
                    },
                    player2: {}
                });
            });

            it('should enter play with correct stats', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.happyJoyfulAdventurer);
                context.player1.clickPrompt('Play Happy');

                expect(context.happyJoyfulAdventurer).toBeInZone('character');
                expect(context.happyJoyfulAdventurer.getStrength()).toBe(3);
                expect(context.happyJoyfulAdventurer.getWillpower()).toBe(3);
            });
        });
    });
});
