describe('Aurora Holding Court', function() {
    integration(function(contextRef) {
        describe('Aurora Holding Court\'s ability [ROYAL WELCOME] Whenever this character quests, you pay 1 <INK_COST> less for the next Princess or Queen character you play this turn.', function() {
            describe('when Aurora quests', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['aurora_holding court'],
                            hand: ['cinderella_stouthearted'] // 5 cost, Princess
                        }
                    });
                });

                it('should have quest ability and be able to quest', function () {
                    const { context } = contextRef;

                    // Quest with Aurora
                    context.player1.clickCard(context.auroraHoldingCourt);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Quest',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Quest');

                    expect(context.auroraHoldingCourt.exerted).toBe(true);
                    expect(context.player1.lore).toBe(1); // Aurora has 1 lore
                });
            });

            describe('when Aurora quests and then a Princess is played', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['aurora_holding court'],
                            hand: ['cinderella_stouthearted'] // 7 cost, Princess
                        }
                    });
                });

                it('should reduce the cost of the Princess by 1', function () {
                    const { context } = contextRef;

                    // Quest with Aurora
                    context.player1.clickCard(context.auroraHoldingCourt);
                    context.player1.clickPrompt('Quest');

                    // Play Cinderella, should cost 6 instead of 7
                    context.player1.clickCard(context.cinderellaStouthearted);
                    context.player1.clickPrompt('Play Cinderella');

                    // Should have paid 6 ink (7 - 1 discount)
                    expect(context.player1.exertedInkCount).toBe(6);
                    expect(context.cinderellaStouthearted).toBeInZone('character');
                });
            });

            describe('when Aurora quests and then a non-Princess character is played', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['aurora_holding court'],
                            hand: ['basil_practiced detective'] // 1 cost, not Princess/Queen
                        }
                    });
                });

                it('should NOT reduce the cost of the non-Princess/Queen character', function () {
                    const { context } = contextRef;

                    // Quest with Aurora
                    context.player1.clickCard(context.auroraHoldingCourt);
                    context.player1.clickPrompt('Quest');

                    // Play Basil, should cost full price (1)
                    context.player1.clickCard(context.basilPracticedDetective);
                    context.player1.clickPrompt('Play Basil');

                    // Should have paid 1 ink (no discount)
                    expect(context.player1.exertedInkCount).toBe(1);
                    expect(context.basilPracticedDetective).toBeInZone('character');
                });
            });

            describe('when no quest happens', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['aurora_holding court'],
                            hand: ['cinderella_stouthearted'] // 7 cost, Princess
                        }
                    });
                });

                it('should not reduce cost if Aurora does not quest', function () {
                    const { context } = contextRef;

                    // Play Cinderella WITHOUT questing with Aurora first
                    context.player1.clickCard(context.cinderellaStouthearted);
                    context.player1.clickPrompt('Play Cinderella');

                    // Should have paid 7 ink (no discount)
                    expect(context.player1.exertedInkCount).toBe(7);
                    expect(context.cinderellaStouthearted).toBeInZone('character');
                });
            });
        });

        describe('Aurora in combination with other cost reduction cards', function() {
            describe('when Aurora and Huey both quest', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['aurora_holding court', 'huey_reliable leader'],
                            hand: ['cinderella_stouthearted'] // 7 cost, Princess
                        }
                    });
                });

                it('should stack both discounts for a Princess', function () {
                    const { context } = contextRef;

                    // Quest with Aurora
                    context.player1.clickCard(context.auroraHoldingCourt);
                    context.player1.clickPrompt('Quest');

                    // Quest with Huey
                    context.player1.clickCard(context.hueyReliableLeader);
                    context.player1.clickPrompt('Quest');

                    // Play Cinderella, should cost 5 (7 - 1 from Aurora - 1 from Huey)
                    context.player1.clickCard(context.cinderellaStouthearted);
                    context.player1.clickPrompt('Play Cinderella');

                    // Should have paid 5 ink (7 - 2 discount)
                    expect(context.player1.exertedInkCount).toBe(5);
                    expect(context.cinderellaStouthearted).toBeInZone('character');
                });
            });

            describe('when Aurora, Huey, and Pluto all activate', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['aurora_holding court', 'huey_reliable leader', 'pluto_friendly pooch'],
                            hand: ['cinderella_stouthearted'] // 7 cost, Princess
                        }
                    });
                });

                it('should stack all three discounts for a Princess', function () {
                    const { context } = contextRef;

                    // Quest with Aurora
                    context.player1.clickCard(context.auroraHoldingCourt);
                    context.player1.clickPrompt('Quest');

                    // Quest with Huey
                    context.player1.clickCard(context.hueyReliableLeader);
                    context.player1.clickPrompt('Quest');

                    // Activate Pluto's ability
                    context.player1.clickCard(context.plutoFriendlyPooch);
                    context.player1.clickPrompt('[GOOD DOG] <EXERT> — You pay 1 <INK_COST> less for the next character you play this turn.');

                    // Play Cinderella, should cost 4 (7 - 1 from Aurora - 1 from Huey - 1 from Pluto)
                    context.player1.clickCard(context.cinderellaStouthearted);
                    context.player1.clickPrompt('Play Cinderella');

                    // Should have paid 4 ink (7 - 3 discount)
                    expect(context.player1.exertedInkCount).toBe(4);
                    expect(context.cinderellaStouthearted).toBeInZone('character');
                });
            });
        });
    });
});
