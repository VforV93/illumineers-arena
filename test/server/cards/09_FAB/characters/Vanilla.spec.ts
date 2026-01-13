describe('09_FAB Vanilla Characters', function() {
    integration(function(contextRef) {
        describe('All vanilla characters should be recognized by the game engine', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: [
                            'powerline_taking the stage',
                            'tick-tock_ever-present pursuer'
                        ]
                    }
                });
            });

            it('should load all vanilla characters without errors', function () {
                const { context } = contextRef;

                // Verify all cards are loaded and accessible
                expect(context.powerlineTakingTheStage).toBeDefined();
                expect(context.ticktockEverpresentPursuer).toBeDefined();

                // Verify all cards are in hand
                expect(context.powerlineTakingTheStage).toBeInZone('hand');
                expect(context.ticktockEverpresentPursuer).toBeInZone('hand');
            });
        });
    });
});
