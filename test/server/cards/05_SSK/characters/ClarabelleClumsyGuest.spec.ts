describe('Clarabelle - Clumsy Guest', function() {
    integration(function(contextRef) {
        describe('Clarabelle Clumsy Guest\'s ability, [BUTTERFINGERS] When you play this character, you may pay 2 to banish chosen item.', function() {
            describe('when opponent has an item', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['clarabelle_clumsy guest'],
                            inkwell: 3
                        },
                        player2: {
                            item: ['emerald chromicon']
                        }
                    });
                });

                it('should banish the chosen item when paying 2 ink', function () {
                    const { context } = contextRef;

                    // Verify item starts in play
                    expect(context.emeraldChromicon).toBeInZone('item');

                    // Play Clarabelle
                    context.player1.clickCard(context.clarabelleClumsyGuest);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Play Clarabelle',
                        'Ink',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Play Clarabelle');
                    expect(context.player1.exertedInkCount).toBe(1);

                    // Should be prompted to choose an item or pass
                    expect(context.player1).toBeAbleToSelectExactly([context.emeraldChromicon]);
                    context.player1.clickCard(context.emeraldChromicon);

                    // Verify item was banished
                    expect(context.emeraldChromicon).toBeInZone('discard');
                    expect(context.clarabelleClumsyGuest).toBeInZone('character');

                    // Verify 2 ink was spent
                    expect(context.player1.exertedInkCount).toBe(3); // 1 for Clarabelle + 2 for ability
                });

                it('should allow not paying the 2 ink (optional)', function () {
                    const { context } = contextRef;

                    // Verify item starts in play
                    expect(context.emeraldChromicon).toBeInZone('item');

                    // Play Clarabelle
                    context.player1.clickCard(context.clarabelleClumsyGuest);
                    context.player1.clickPrompt('Play Clarabelle');
                    expect(context.player1.exertedInkCount).toBe(1);

                    expect(context.player1).toHavePrompt('[BUTTERFINGERS] When you play this character, you may pay 2 <INK_COST> to banish chosen item.');

                    // Decline the ability
                    context.player1.clickPrompt('Pass');

                    // Verify item was not banished
                    expect(context.emeraldChromicon).toBeInZone('item');
                    expect(context.clarabelleClumsyGuest).toBeInZone('character');

                    // Verify only 1 ink was spent (for Clarabelle)
                    expect(context.player1.exertedInkCount).toBe(1);
                });
            });

            describe('when player has own item', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['clarabelle_clumsy guest'],
                            item: ['junior woodchuck guidebook'],
                            inkwell: 3
                        },
                        player2: {
                            item: ['emerald chromicon']
                        }
                    });
                });

                it('should be able to target own items', function () {
                    const { context } = contextRef;

                    // Play Clarabelle
                    context.player1.clickCard(context.clarabelleClumsyGuest);
                    context.player1.clickPrompt('Play Clarabelle');

                    expect(context.player1).toHavePrompt('[BUTTERFINGERS] When you play this character, you may pay 2 <INK_COST> to banish chosen item.');

                    // Should be able to target own or opponent's items
                    expect(context.player1).toBeAbleToSelectExactly([
                        context.juniorWoodchuckGuidebook,
                        context.emeraldChromicon
                    ]);
                    context.player1.clickCard(context.juniorWoodchuckGuidebook);

                    // Verify own item was banished
                    expect(context.juniorWoodchuckGuidebook).toBeInZone('discard');
                });
            });

            describe('when no items in play', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['clarabelle_clumsy guest'],
                            inkwell: 2
                        },
                        player2: {
                            character: ['captain hook_forceful duelist']
                        }
                    });
                });

                it('should not prompt for ability when no items available', function () {
                    const { context } = contextRef;

                    // Play Clarabelle
                    context.player1.clickCard(context.clarabelleClumsyGuest);
                    context.player1.clickPrompt('Play Clarabelle');

                    // Should not be prompted for the ability
                    expect(context.clarabelleClumsyGuest).toBeInZone('character');
                    expect(context.player1.exertedInkCount).toBe(1);

                    expect(context.player1).not.toHavePrompt('[BUTTERFINGERS] When you play this character, you may pay 2 <INK_COST> to banish chosen item.');
                });
            });
        });
    });
});
