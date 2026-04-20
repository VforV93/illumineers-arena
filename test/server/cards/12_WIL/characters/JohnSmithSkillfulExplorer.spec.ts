describe('John Smith Skillful Explorer', function () {
    integration(function (contextRef) {
        describe('basic play and quest', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['john smith_skillful explorer'],
                        inkwell: 1
                    },
                    player2: {}
                });
            });

            it('should enter play and be able to quest next turn', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.johnSmithSkillfulExplorer);
                context.player1.clickPrompt('Play John Smith');

                expect(context.johnSmithSkillfulExplorer).toBeInZone('character');

                context.player1.passAction();
                context.player2.passAction();

                // Now dry — can quest for 2 lore
                const loreBefore = context.player1.lore;
                context.player1.clickCard(context.johnSmithSkillfulExplorer);
                context.player1.clickPrompt('Quest');

                expect(context.player1.lore).toBe(loreBefore + 2);
            });
        });
    });
});
