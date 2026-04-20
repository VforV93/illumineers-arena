describe('Casa Madrigal Courtyard', function () {
    integration(function (contextRef) {
        describe('[Healing Home] - removes damage from questing character', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        location: [{ card: 'casa madrigal_courtyard', damage: 2, charactersIn: ['elsa_snow queen'] }],
                        character: [{ card: 'elsa_snow queen', damage: 2 }],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should offer to remove up to 2 damage from the questing character', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Quest');

                // First distributeHealingAmong: remove 2 damage from Elsa
                context.player1.setDistributeHealingPromptState(new Map([
                    [context.elsaSnowQueen, 2]
                ]));

                // Second distributeHealingAmong: skip location heal
                context.player1.setDistributeHealingPromptState(new Map());

                expect(context.elsaSnowQueen.damage).toBe(0);
            });

            it('should offer to remove up to 2 damage from the location', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Quest');

                // Skip character heal
                context.player1.setDistributeHealingPromptState(new Map());

                // Remove 2 damage from location
                context.player1.setDistributeHealingPromptState(new Map([
                    [context.casaMadrigalCourtyard, 2]
                ]));

                expect(context.casaMadrigalCourtyard.damage).toBe(0);
            });
        });

        describe('[Healing Home] - can skip both heals', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        location: [{ card: 'casa madrigal_courtyard', damage: 2, charactersIn: ['elsa_snow queen'] }],
                        character: [{ card: 'elsa_snow queen', damage: 2 }],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should allow skipping both healing prompts', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Quest');

                // Skip character heal
                context.player1.setDistributeHealingPromptState(new Map());
                // Skip location heal
                context.player1.setDistributeHealingPromptState(new Map());

                expect(context.elsaSnowQueen.damage).toBe(2);
                expect(context.casaMadrigalCourtyard.damage).toBe(2);
            });
        });
    });
});
