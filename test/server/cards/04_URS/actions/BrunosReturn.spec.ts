describe('Bruno\'s Return', function () {
    integration(function (contextRef) {
        describe('Return a character from discard to hand, then remove up to 2 damage from chosen character', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['bruno\'s return'],
                        discard: ['elsa_snow queen'],
                        character: [{ card: 'pete_born to cheat', damage: 2 }],
                        inkwell: 4
                    },
                    player2: {}
                });
            });

            it('should return character from discard and remove up to 2 damage', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.brunosReturn);
                context.player1.clickPrompt('Play Bruno\'s Return');

                // First: choose a character from discard to return
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen).toBeInZone('hand');

                // Then: remove up to 2 damage from chosen character
                context.player1.setDistributeHealingPromptState(new Map([
                    [context.peteBornToCheat, 2]
                ]));

                expect(context.peteBornToCheat.damage).toBe(0);
            });

            it('should allow skipping the healing step', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.brunosReturn);
                context.player1.clickPrompt('Play Bruno\'s Return');
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen).toBeInZone('hand');

                // Skip healing
                context.player1.setDistributeHealingPromptState(new Map());

                expect(context.peteBornToCheat.damage).toBe(2);
            });
        });
    });
});
