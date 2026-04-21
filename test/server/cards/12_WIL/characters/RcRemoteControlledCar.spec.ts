describe('RC Remote-Controlled Car', function () {
    integration(function (contextRef) {
        // =====================================================================
        // [Low Batteries] — must pay 1 ink to quest
        // =====================================================================
        describe('[Low Batteries] - can quest when 1 ink is available (costs 1 additional ink)', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['rc_remote-controlled car'],
                        inkwell: 1
                    },
                    player2: {}
                });
            });

            it('should quest and consume 1 ink for the Low Batteries cost', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.rcRemotecontrolledCar);
                context.player1.clickPrompt('Quest');

                expect(context.rcRemotecontrolledCar.exerted).toBe(true);
                expect(context.player1.exertedInkCount).toBe(1);
            });
        });

        describe('[Low Batteries] - cannot quest with 0 available ink', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['rc_remote-controlled car'],
                        inkwell: 0
                    },
                    player2: {}
                });
            });

            it('should not have Quest as an enabled option when no ink is available', function () {
                const { context } = contextRef;

                // With 0 ink, RC car has no available actions and is not selectable
                expect(context.player1).not.toBeAbleToSelect(context.rcRemotecontrolledCar);
            });
        });

        // =====================================================================
        // [Low Batteries] — must pay 1 ink to challenge
        // =====================================================================
        describe('[Low Batteries] - can challenge when 1 ink is available', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['rc_remote-controlled car'],
                        inkwell: 1
                    },
                    player2: {
                        character: [{ card: 'pete_games referee', exerted: true }]
                    }
                });
            });

            it('should challenge and consume 1 ink for the Low Batteries cost', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.rcRemotecontrolledCar);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.player1.exertedInkCount).toBe(1);
            });
        });

        describe('[Low Batteries] - cannot challenge with 0 available ink', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['rc_remote-controlled car'],
                        inkwell: 0
                    },
                    player2: {
                        character: [{ card: 'pete_games referee', exerted: true }]
                    }
                });
            });

            it('should not have Challenge as an enabled option when no ink is available', function () {
                const { context } = contextRef;

                // With 0 ink, RC car has no available actions and is not selectable
                expect(context.player1).not.toBeAbleToSelect(context.rcRemotecontrolledCar);
            });
        });
    });
});
