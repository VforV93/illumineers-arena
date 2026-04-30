describe('Prince John Opportunistic Briber', function () {
    integration(function (contextRef) {
        describe('[TAXES NEVER FAIL ME] Whenever you play an item, this character gets +2 strength this turn.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['prince john_opportunistic briber'],
                        hand: ['plate armor'],
                        inkwell: 4
                    },
                    player2: {}
                });
            });

            it('should gain +2 strength when an item is played', function () {
                const { context } = contextRef;

                const strengthBefore = context.princeJohnOpportunisticBriber.getStrength();

                context.player1.clickCard(context.plateArmor);
                context.player1.clickPrompt('Play Plate Armor');

                expect(context.princeJohnOpportunisticBriber.getStrength()).toBe(strengthBefore + 2);
            });

            it('should have +2 strength expire at start of next turn', function () {
                const { context } = contextRef;

                const strengthBefore = context.princeJohnOpportunisticBriber.getStrength();

                context.player1.clickCard(context.plateArmor);
                context.player1.clickPrompt('Play Plate Armor');

                expect(context.princeJohnOpportunisticBriber.getStrength()).toBe(strengthBefore + 2);

                context.player1.passAction();
                context.player2.passAction();

                expect(context.princeJohnOpportunisticBriber.getStrength()).toBe(strengthBefore);
            });
        });
    });
});
