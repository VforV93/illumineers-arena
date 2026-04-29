describe('Distract', function () {
    integration(function (contextRef) {
        describe('Chosen character gets -2 strength this turn. Draw a card.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['distract'],
                        deck: ['doc_bold knight'],
                        inkwell: 3
                    },
                    player2: {
                        character: ['yzma_scary beyond all reason']
                    }
                });
            });

            it('should reduce chosen character strength by 2 and draw a card', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;
                const yzmaBaseStr = context.yzmaScaryBeyondAllReason.getStrength();

                context.player1.clickCard(context.distract);
                context.player1.clickPrompt('Play Distract');

                // Both effects fire (amountOfChoices: 2)
                context.player1.clickPrompt('Give -2 <STRENGTH>');
                context.player1.clickCard(context.yzmaScaryBeyondAllReason);

                context.player1.clickPrompt('Draw a card');

                expect(context.yzmaScaryBeyondAllReason.getStrength()).toBe(yzmaBaseStr - 2);
                expect(context.player1.hand.length).toBe(initialHandSize); // -1 played +1 drawn
            });

            it('should remove strength reduction at end of turn', function () {
                const { context } = contextRef;

                const yzmaBaseStr = context.yzmaScaryBeyondAllReason.getStrength();

                context.player1.clickCard(context.distract);
                context.player1.clickPrompt('Play Distract');

                context.player1.clickPrompt('Give -2 <STRENGTH>');
                context.player1.clickCard(context.yzmaScaryBeyondAllReason);
                context.player1.clickPrompt('Draw a card');

                expect(context.yzmaScaryBeyondAllReason.getStrength()).toBe(yzmaBaseStr - 2);

                context.player1.passAction();
                context.player2.passAction();

                // Strength restored after end of turn
                expect(context.yzmaScaryBeyondAllReason.getStrength()).toBe(yzmaBaseStr);
            });
        });
    });
});
