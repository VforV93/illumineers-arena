describe('Benja Guardian of the Dragon Gem', function() {
    integration(function(contextRef) {
        describe('Benja Guardian of the Dragon Gem\'s ability, [WE HAVE A CHOICE] When you play this character, you may banish chosen item.', function() {
            describe('when opponent has an item', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['benja_guardian of the dragon gem'],
                            deck: ['basil_practiced detective']
                        },
                        player2: {
                            item: ['emerald chromicon']
                        }
                    });
                });

                it('should banish the chosen item', function () {
                    const { context } = contextRef;

                    // Verify item starts in play
                    expect(context.emeraldChromicon).toBeInZone('item');

                    // Play Benja
                    context.player1.clickCard(context.benjaGuardianOfTheDragonGem);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Play Benja',
                        'Ink',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Play Benja');

                    // Should be prompted to choose an item
                    expect(context.player1).toBeAbleToSelectExactly([context.emeraldChromicon]);
                    context.player1.clickCard(context.emeraldChromicon);

                    // Verify item was banished
                    expect(context.emeraldChromicon).toBeInZone('discard');
                    expect(context.benjaGuardianOfTheDragonGem).toBeInZone('character');
                });

                it('should allow not choosing an item (optional)', function () {
                    const { context } = contextRef;

                    // Verify item starts in play
                    expect(context.emeraldChromicon).toBeInZone('item');

                    // Play Benja
                    context.player1.clickCard(context.benjaGuardianOfTheDragonGem);
                    context.player1.clickPrompt('Play Benja');

                    // Should be prompted to choose an item, decline
                    expect(context.player1).toBeAbleToSelectExactly([context.emeraldChromicon]);
                    context.player1.clickPrompt('Choose nothing');

                    // Verify item was not banished
                    expect(context.emeraldChromicon).toBeInZone('item');
                    expect(context.benjaGuardianOfTheDragonGem).toBeInZone('character');
                });
            });

            describe('when player has their own item', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['benja_guardian of the dragon gem'],
                            item: ['emerald chromicon'],
                            deck: ['basil_practiced detective']
                        },
                        player2: {
                            hand: ['fire the cannons!']
                        }
                    });
                });

                it('should allow banishing own item', function () {
                    const { context } = contextRef;

                    // Verify item starts in play
                    expect(context.emeraldChromicon).toBeInZone('item');

                    // Play Benja
                    context.player1.clickCard(context.benjaGuardianOfTheDragonGem);
                    context.player1.clickPrompt('Play Benja');

                    // Should be prompted to choose an item
                    expect(context.player1).toBeAbleToSelectExactly([context.emeraldChromicon]);
                    context.player1.clickCard(context.emeraldChromicon);

                    // Verify item was banished
                    expect(context.emeraldChromicon).toBeInZone('discard');
                    expect(context.benjaGuardianOfTheDragonGem).toBeInZone('character');
                });
            });

            describe('when both players have items', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['benja_guardian of the dragon gem'],
                            item: ['emerald chromicon'],
                            deck: ['basil_practiced detective']
                        },
                        player2: {
                            item: ['amethyst chromicon']
                        }
                    });
                });

                it('should allow choosing from any item', function () {
                    const { context } = contextRef;

                    // Verify items start in play
                    expect(context.emeraldChromicon).toBeInZone('item');
                    expect(context.amethystChromicon).toBeInZone('item');

                    // Play Benja
                    context.player1.clickCard(context.benjaGuardianOfTheDragonGem);
                    context.player1.clickPrompt('Play Benja');

                    // Should be prompted to choose an item from both players
                    expect(context.player1).toBeAbleToSelectExactly([context.emeraldChromicon, context.amethystChromicon]);
                    context.player1.clickCard(context.amethystChromicon);

                    // Verify opponent's item was banished
                    expect(context.amethystChromicon).toBeInZone('discard');
                    expect(context.emeraldChromicon).toBeInZone('item');
                    expect(context.benjaGuardianOfTheDragonGem).toBeInZone('character');
                });
            });

            describe('when no items are in play', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['benja_guardian of the dragon gem'],
                            deck: ['basil_practiced detective']
                        },
                        player2: {
                            hand: ['fire the cannons!']
                        }
                    });
                });

                it('should still allow playing the character', function () {
                    const { context } = contextRef;

                    // Play Benja
                    context.player1.clickCard(context.benjaGuardianOfTheDragonGem);
                    context.player1.clickPrompt('Play Benja');

                    // Character should enter play without errors
                    expect(context.benjaGuardianOfTheDragonGem).toBeInZone('character');
                    expect(context.player1).toHaveEnabledPromptButton('Pass');
                });
            });
        });
    });
});
