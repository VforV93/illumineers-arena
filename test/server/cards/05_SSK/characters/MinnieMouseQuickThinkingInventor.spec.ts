describe('Minnie Mouse Quick-Thinking Inventor', function () {
    integration(function (contextRef) {
        describe('[CAKE CATAPULT] When you play this character, chosen character gets -2 Strength this turn.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['minnie mouse_quick-thinking inventor'],
                        inkwell: 2
                    },
                    player2: {
                        character: ['yzma_scary beyond all reason']
                    }
                });
            });

            it('should give chosen character -2 strength this turn', function () {
                const { context } = contextRef;

                const baseStrength = context.yzmaScaryBeyondAllReason.getStrength();

                context.player1.clickCard(context.minnieMouseQuickthinkingInventor);
                context.player1.clickPrompt('Play Minnie Mouse');

                context.player1.clickCard(context.yzmaScaryBeyondAllReason);

                expect(context.yzmaScaryBeyondAllReason.getStrength()).toBe(baseStrength - 2);

                // Strength returns to base at end of turn
                context.player1.passAction();
                expect(context.yzmaScaryBeyondAllReason.getStrength()).toBe(baseStrength);
            });
        });
    });
});
