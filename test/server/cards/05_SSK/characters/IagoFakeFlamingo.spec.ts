describe('Iago Fake Flamingo', function () {
    integration(function (contextRef) {
        describe('[IN DISGUISE] Whenever this character quests, you pay 2 less for the next action you play this turn.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['iago_fake flamingo'],
                        hand: ['fire the cannons!'],
                        inkwell: 0
                    }
                });
            });

            it('should allow playing an action for free after questing', function () {
                const { context } = contextRef;

                // With 0 ink, fire the cannons! (cost 1) is not playable
                expect(context.player1).not.toBeAbleToSelect(context.fireTheCannons);

                // Iago quests
                context.player1.clickCard(context.iagoFakeFlamingo);
                context.player1.clickPrompt('Quest');

                // Discount of 2 applies → fire the cannons! costs max(0, 1-2) = 0 → playable
                expect(context.player1).toBeAbleToSelect(context.fireTheCannons);
            });
        });
    });
});
