describe('Ink Geyser', function() {
    integration(function(contextRef) {
        describe('Ink Geyser action ability', function() {
            describe('when both players have more than 3 cards in inkwell', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['ink geyser'],
                            inkwell: 5 // More than 3
                        },
                        player2: {
                            inkwell: 6 // More than 3
                        }
                    });
                });

                it('should exert all inkwell cards and return excess cards to hand for both players', function () {
                    const { context } = contextRef;

                    // Check initial state
                    expect(context.player1.inkwell.length).toBe(5);
                    expect(context.player2.inkwell.length).toBe(6);

                    // Play Ink Geyser
                    context.player1.clickCard(context.inkGeyser);
                    context.player1.clickPrompt('Play Ink Geyser');

                    // Both players should now have exactly 3 cards in inkwell
                    expect(context.player1.inkwell.length).toBe(3);
                    expect(context.player2.inkwell.length).toBe(3);

                    // All remaining inkwell cards should be exerted
                    expect(context.player1.exertedInkCount).toBe(3);
                    expect(context.player2.exertedInkCount).toBe(3);

                    // Cards should have been returned to hands
                    expect(context.player1.hand.length).toBe(2); // 5 - 3 = 2 returned
                    expect(context.player2.hand.length).toBe(3); // 6 - 3 = 3 returned

                    // Ink Geyser should be in discard
                    expect(context.inkGeyser).toBeInZone('discard');
                });
            });

            describe('when one player has 3 or fewer cards in inkwell', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['ink geyser'],
                            inkwell: 3 // Exactly 3
                        },
                        player2: {
                            inkwell: 5 // More than 3
                        }
                    });
                });

                it('should only return cards for player with more than 3', function () {
                    const { context } = contextRef;

                    // Check initial state
                    expect(context.player1.inkwell.length).toBe(3);
                    expect(context.player2.inkwell.length).toBe(5);

                    // Play Ink Geyser
                    context.player1.clickCard(context.inkGeyser);
                    context.player1.clickPrompt('Play Ink Geyser');

                    // Player 1 should still have 3 cards in inkwell (no cards returned)
                    expect(context.player1.inkwell.length).toBe(3);
                    expect(context.player1.hand.length).toBe(0);

                    // Player 2 should now have exactly 3 cards in inkwell
                    expect(context.player2.inkwell.length).toBe(3);
                    expect(context.player2.hand.length).toBe(2); // 5 - 3 = 2 returned

                    // All inkwell cards should be exerted for both players
                    expect(context.player1.exertedInkCount).toBe(3);
                    expect(context.player2.exertedInkCount).toBe(3);
                });
            });

            describe('when both players have 3 or fewer cards in inkwell', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['ink geyser'],
                            inkwell: 3 // Need at least 3 to play Ink Geyser (cost 3)
                        },
                        player2: {
                            inkwell: 1
                        }
                    });
                });

                it('should only exert inkwell cards, not return any to hand', function () {
                    const { context } = contextRef;

                    // Check initial state
                    expect(context.player1.inkwell.length).toBe(3);
                    expect(context.player2.inkwell.length).toBe(1);

                    // Play Ink Geyser
                    context.player1.clickCard(context.inkGeyser);
                    context.player1.clickPrompt('Play Ink Geyser');

                    // Both players should have same number of inkwell cards (no cards returned)
                    expect(context.player1.inkwell.length).toBe(3);
                    expect(context.player2.inkwell.length).toBe(1);

                    // No cards should be returned to hand
                    expect(context.player1.hand.length).toBe(0);
                    expect(context.player2.hand.length).toBe(0);

                    // All inkwell cards should be exerted
                    expect(context.player1.exertedInkCount).toBe(3);
                    expect(context.player2.exertedInkCount).toBe(1);
                });
            });

            describe('when inkwell is already partially exerted', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['ink geyser', 'basil_practiced detective'],
                            inkwell: 5
                        },
                        player2: {
                            inkwell: 4
                        }
                    });
                });

                it('should exert all inkwell cards including already exerted ones', function () {
                    const { context } = contextRef;

                    // Play a character to exert some ink
                    context.player1.clickCard(context.basilPracticedDetective);
                    context.player1.clickPrompt('Play Basil');

                    expect(context.player1.exertedInkCount).toBe(1);

                    // Play Ink Geyser
                    context.player1.clickCard(context.inkGeyser);
                    context.player1.clickPrompt('Play Ink Geyser');

                    // Both players should now have exactly 3 cards in inkwell
                    expect(context.player1.inkwell.length).toBe(3);
                    expect(context.player2.inkwell.length).toBe(3);

                    // All remaining inkwell cards should be exerted
                    expect(context.player1.exertedInkCount).toBe(3);
                    expect(context.player2.exertedInkCount).toBe(3);
                });
            });
        });
    });
});
