describe('Medal of Heroes', function () {
    integration(function (contextRef) {
        describe('[CONGRATULATIONS, SOLDIER] Banish this item, 2 — Chosen character of yours gets +2 lore this turn.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['medal of heroes'],
                        character: ['elsa_snow queen'],
                        inkwell: 10
                    },
                    player2: {}
                });
            });

            it('should banish the item and give +2 lore to chosen character this turn', function () {
                const { context } = contextRef;

                const loreBefore = context.player1.lore;
                const questValueBefore = context.elsaSnowQueen.getQuestValue();

                context.player1.clickCard(context.medalOfHeroes);
                context.player1.clickPrompt('[CONGRATULATIONS, SOLDIER] <EXERT>, 2 <INK_COST> — Chosen character of yours gets +2 <LORE> this turn.');
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.medalOfHeroes).toBeInZone('discard');
                expect(context.elsaSnowQueen.getQuestValue()).toBe(questValueBefore + 2);
                expect(context.player1.exertedInkCount).toBe(2);
            });
        });
    });
});
