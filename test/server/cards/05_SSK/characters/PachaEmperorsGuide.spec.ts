describe('Pacha Emperor\'s Guide', function () {
    integration(function (contextRef) {
        describe('[HELPFUL SUPPLIES] At the start of your turn, if you have an item in play, gain 1 lore.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['pacha_emperor\'s guide'],
                        item: ['plate armor'],
                        lore: 0
                    },
                    player2: {}
                });
            });

            it('should gain 1 lore at the start of turn when an item is in play', function () {
                const { context } = contextRef;

                context.player1.passAction();
                context.player2.passAction();

                expect(context.player1.lore).toBe(1);
            });
        });

        describe('[PERFECT DIRECTIONS] At the start of your turn, if you have a location in play, gain 1 lore.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['pacha_emperor\'s guide'],
                        location: ['merlin\'s cottage_the wizard\'s home'],
                        lore: 0
                    },
                    player2: {}
                });
            });

            it('should gain 1 lore at the start of turn when a location is in play', function () {
                const { context } = contextRef;

                context.player1.passAction();
                context.player2.passAction();

                expect(context.player1.lore).toBe(1);
            });
        });

        describe('when both an item and a location are in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['pacha_emperor\'s guide'],
                        item: ['plate armor'],
                        location: ['merlin\'s cottage_the wizard\'s home'],
                        lore: 0
                    },
                    player2: {}
                });
            });

            it('should gain 2 lore at the start of turn when both item and location are in play', function () {
                const { context } = contextRef;

                context.player1.passAction();
                context.player2.passAction();

                // Two triggered abilities fire; select first, second auto-resolves
                context.player1.clickPrompt('[HELPFUL SUPPLIES] At the start of your turn, if you have an item in play, gain 1 lore.');

                expect(context.player1.lore).toBe(2);
            });
        });
    });
});
