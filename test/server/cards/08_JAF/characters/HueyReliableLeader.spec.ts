describe('Huey Reliable Leader', function() {
    integration(function(contextRef) {
        describe('Huey Reliable Leader\'s ability [I KNOW THE WAY] Whenever this character quests, you pay 1 <INK_COST> less for the next character you play this turn.', function() {
            describe('when Huey quests', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['huey_reliable leader'],
                            hand: ['basil_practiced detective'] // 2 cost character
                        }
                    });
                });

                it('should have quest ability and be able to quest', function () {
                    const { context } = contextRef;

                    // Quest with Huey
                    context.player1.clickCard(context.hueyReliableLeader);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Quest',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Quest');

                    expect(context.hueyReliableLeader.exerted).toBe(true);
                    expect(context.player1.lore).toBe(1); // Huey has 1 lore
                });
            });

            describe('when Huey quests and then a character is played', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['huey_reliable leader'],
                            hand: ['basil_practiced detective'] // 1 cost character
                        }
                    });
                });

                it('should reduce the cost of the character by 1', function () {
                    const { context } = contextRef;

                    // Quest with Huey
                    context.player1.clickCard(context.hueyReliableLeader);
                    context.player1.clickPrompt('Quest');

                    // Play Basil, should cost 0 instead of 1 (reduced to 0)
                    context.player1.clickCard(context.basilPracticedDetective);
                    context.player1.clickPrompt('Play Basil');

                    // Should have paid 0 ink (1 - 1 discount = 0)
                    expect(context.player1.exertedInkCount).toBe(0);
                    expect(context.basilPracticedDetective).toBeInZone('character');
                });
            });

            describe('when no quest happens', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['huey_reliable leader'],
                            hand: ['basil_practiced detective'] // 1 cost character
                        }
                    });
                });

                it('should not reduce cost if Huey does not quest', function () {
                    const { context } = contextRef;

                    // Play Basil WITHOUT questing with Huey first
                    context.player1.clickCard(context.basilPracticedDetective);
                    context.player1.clickPrompt('Play Basil');

                    // Should have paid 1 ink (no discount)
                    expect(context.player1.exertedInkCount).toBe(1);
                    expect(context.basilPracticedDetective).toBeInZone('character');
                });
            });
        });

        describe('Huey in combination with other cost reduction cards', function() {
            describe('when Huey and Pluto both activate', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['huey_reliable leader', 'pluto_friendly pooch'],
                            hand: ['cinderella_stouthearted'] // 7 cost character
                        }
                    });
                });

                it('should stack both discounts', function () {
                    const { context } = contextRef;

                    // Quest with Huey
                    context.player1.clickCard(context.hueyReliableLeader);
                    context.player1.clickPrompt('Quest');

                    // Activate Pluto's ability
                    context.player1.clickCard(context.plutoFriendlyPooch);
                    context.player1.clickPrompt('[GOOD DOG] <EXERT> — You pay 1 <INK_COST> less for the next character you play this turn.');

                    // Play Cinderella, should cost 5 (7 - 1 from Huey - 1 from Pluto)
                    context.player1.clickCard(context.cinderellaStouthearted);
                    context.player1.clickPrompt('Play Cinderella');

                    // Should have paid 5 ink (7 - 2 discount)
                    expect(context.player1.exertedInkCount).toBe(5);
                    expect(context.cinderellaStouthearted).toBeInZone('character');
                });
            });
        });
    });
});
