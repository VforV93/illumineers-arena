describe('Arthur Wizard\'s Apprentice', function () {
    integration(function (contextRef) {
        describe('[STUDENT] Whenever this character quests, you may return another chosen character of yours to your hand to gain 2 lore', function () {
            describe('when another character is in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            // arthur quest_value:1, so questing gives 1 lore; STUDENT gives 2 more = 3 total
                            character: ['arthur_wizard\'s apprentice', 'elsa_snow queen']
                        },
                        player2: {}
                    });
                });

                it('should return chosen character and gain 2 lore when trigger chosen', function () {
                    const { context } = contextRef;

                    expect(context.player1.lore).toBe(0);

                    context.player1.clickCard(context.arthurWizardsApprentice);
                    context.player1.clickPrompt('Quest');

                    // Prompt shows ability text + [Pass] + character choices (no separate Trigger button)
                    context.player1.clickCard(context.elsaSnowQueen);

                    expect(context.elsaSnowQueen).toBeInZone('hand');
                    // arthur lore:1 from quest + 2 from STUDENT = 3
                    expect(context.player1.lore).toBe(3);
                });

                it('should not gain extra lore when Pass chosen', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.arthurWizardsApprentice);
                    context.player1.clickPrompt('Quest');

                    context.player1.clickPrompt('Pass');

                    expect(context.elsaSnowQueen).toBeInZone('character');
                    // Only arthur's quest lore:1, no STUDENT bonus
                    expect(context.player1.lore).toBe(1);
                });
            });
        });
    });
});
