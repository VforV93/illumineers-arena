describe('Camilo Madrigal Family Copycat', function () {
    integration(function (contextRef) {
        describe('[IMITATE] Whenever this character quests, you may gain lore equal to the lore of chosen other character of yours. Return that character to your hand.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'camilo madrigal_family copycat',
                            'elsa_the fifth spirit'  // 3 lore character
                        ],
                        lore: 0,
                        inkwell: 10
                    },
                    player2: {}
                });
            });

            it('should gain lore equal to chosen character\'s lore and return that character to hand', function () {
                const { context } = contextRef;

                const camiloQuestLore = context.camiloMadrigalFamilyCopycat.getQuestValue();
                const elsaLore = context.elsaTheFifthSpirit.getQuestValue();

                context.player1.clickCard(context.camiloMadrigalFamilyCopycat);
                context.player1.clickPrompt('Quest');

                // Select Elsa as the character to imitate
                expect(context.player1).toBeAbleToSelectExactly([context.elsaTheFifthSpirit]);
                context.player1.clickCard(context.elsaTheFifthSpirit);

                expect(context.player1.lore).toBe(camiloQuestLore + elsaLore);
                expect(context.elsaTheFifthSpirit).toBeInZone('hand');
            });

            it('should allow declining to imitate when questing', function () {
                const { context } = contextRef;

                const camiloQuestLore = context.camiloMadrigalFamilyCopycat.getQuestValue();

                context.player1.clickCard(context.camiloMadrigalFamilyCopycat);
                context.player1.clickPrompt('Quest');

                // Choose nothing
                context.player1.clickPrompt('Choose nothing');

                expect(context.player1.lore).toBe(camiloQuestLore);
                expect(context.elsaTheFifthSpirit).toBeInZone('character');
            });
        });
    });
});
