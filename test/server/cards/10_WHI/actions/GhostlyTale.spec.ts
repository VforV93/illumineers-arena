describe('Ghostly Tale', function() {
    integration(function(contextRef) {
        describe('Ghostly Tale - exert all opposing characters with 2 willpower or less', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['ghostly tale'],
                        inkwell: 5
                    },
                    player2: {
                        character: [
                            'captain hook_forceful duelist',  // willpower 2 - should be exerted
                            'heihei_persistent presence',     // willpower 1 - should be exerted
                            'elsa_snow queen'                  // willpower 3 - should NOT be exerted
                        ]
                    }
                });
            });

            it('should exert all opposing characters with 2 willpower or less', function () {
                const { context } = contextRef;

                expect(context.captainHookForcefulDuelist.exerted).toBeFalse();
                expect(context.heiheiPersistentPresence.exerted).toBeFalse();
                expect(context.elsaSnowQueen.exerted).toBeFalse();

                context.player1.clickCard(context.ghostlyTale);
                context.player1.clickPrompt('Play Ghostly Tale');

                // Characters with 2 or less willpower should be exerted
                expect(context.captainHookForcefulDuelist.exerted).toBeTrue();
                expect(context.heiheiPersistentPresence.exerted).toBeTrue();

                // Elsa has willpower 3 - should not be exerted
                expect(context.elsaSnowQueen.exerted).toBeFalse();
            });
        });

        describe('Ghostly Tale - no valid targets', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['ghostly tale'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['elsa_snow queen']  // willpower 3 - too high
                    }
                });
            });

            it('should not exert characters with more than 2 willpower', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.ghostlyTale);
                context.player1.clickPrompt('Play Ghostly Tale');

                expect(context.elsaSnowQueen.exerted).toBeFalse();
            });
        });
    });
});
