describe('Healing Decanter', function () {
    integration(function (contextRef) {
        describe('[RENEWING ESSENCE] <EXERT> — Remove up to 2 damage from chosen character.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['healing decanter'],
                        character: [{ card: 'elsa_snow queen', damage: 2 }],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should remove up to 2 damage from the chosen character', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.healingDecanter);
                context.player1.clickPrompt('[RENEWING ESSENCE] <EXERT> — Remove up to 2 damage from chosen character.');

                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.setDistributeHealingPromptState(new Map([
                    [context.elsaSnowQueen, 2]
                ]));

                expect(context.elsaSnowQueen.damage).toBe(0);
                expect(context.healingDecanter.exerted).toBe(true);
            });

            it('should allow choosing not to heal', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.healingDecanter);
                context.player1.clickPrompt('[RENEWING ESSENCE] <EXERT> — Remove up to 2 damage from chosen character.');

                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.setDistributeHealingPromptState(new Map());

                expect(context.elsaSnowQueen.damage).toBe(2);
                expect(context.healingDecanter.exerted).toBe(true);
            });
        });
    });
});
