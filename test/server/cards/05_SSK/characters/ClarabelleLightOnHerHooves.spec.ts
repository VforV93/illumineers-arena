describe('Clarabelle - Light on Her Hooves', function() {
    integration(function(contextRef) {
        describe('Clarabelle Light on Her Hooves [KEEP IN STEP] ability when opponent has more cards', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['clarabelle_light on her hooves'],
                        hand: ['elsa_snow queen'],
                        deck: ['doc_bold knight', 'pete_games referee', 'basil_practiced detective', 'stitch_carefree surfer']
                    },
                    player2: {
                        hand: ['captain hook_forceful duelist', 'fire the cannons!', 'be prepared', 'smash']
                    }
                });
            });

            it('should allow drawing cards at end of turn if opponent has more cards', function () {
                const { context } = contextRef;

                const initialHandCount = context.player1.hand.length; // 1 card
                const opponentHandCount = context.player2.hand.length; // 4 cards

                // Pass to end turn - ability triggers after player1 passes
                context.player1.passAction();

                // At end of turn, should be prompted to trigger the ability
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Trigger',
                    'Pass'
                ]);
                context.player1.clickPrompt('Trigger');

                // Should draw cards to match opponent's hand size
                expect(context.player1.hand.length).toBe(opponentHandCount);
            });

            it('should allow player to decline drawing cards', function () {
                const { context } = contextRef;

                const initialHandCount = context.player1.hand.length; // 1 card

                // Pass to end turn - ability triggers after player1 passes
                context.player1.passAction();

                // At end of turn, should be prompted to trigger the ability
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Trigger',
                    'Pass'
                ]);
                context.player1.clickPrompt('Pass');

                // Hand count should remain the same
                expect(context.player1.hand.length).toBe(initialHandCount);
            });

            it('should draw correct number of cards to match opponent', function () {
                const { context } = contextRef;

                // Pass to end turn
                context.player1.passAction();

                // Trigger the ability
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Trigger',
                    'Pass'
                ]);
                context.player1.clickPrompt('Trigger');

                // Should draw exactly 3 cards (from 1 to 4)
                expect(context.player1.hand.length).toBe(4);
                expect(context.player1.deck.length).toBe(1); // 4 cards in deck, drew 3
            });
        });

        describe('Clarabelle Light on Her Hooves [KEEP IN STEP] ability when opponent has same or fewer cards', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['clarabelle_light on her hooves'],
                        hand: ['elsa_snow queen', 'doc_bold knight', 'pete_games referee'],
                        deck: ['basil_practiced detective']
                    },
                    player2: {
                        hand: ['captain hook_forceful duelist', 'fire the cannons!']
                    }
                });
            });

            it('should not trigger ability when player has more cards than opponent', function () {
                const { context } = contextRef;

                const initialHandCount = context.player1.hand.length; // 3 cards
                const opponentHandCount = context.player2.hand.length; // 2 cards

                // Pass to end turn
                context.player1.passAction();

                // Should NOT be prompted for the ability since player has more cards
                expect(context.player1).not.toHaveEnabledPromptButtons([
                    'Trigger',
                    'Pass'
                ]);

                // Hand count should remain the same
                expect(context.player1.hand.length).toBe(initialHandCount);
            });
        });

        describe('Clarabelle Light on Her Hooves [KEEP IN STEP] ability when player has same number of cards', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['clarabelle_light on her hooves'],
                        hand: ['elsa_snow queen', 'doc_bold knight'],
                        deck: ['basil_practiced detective']
                    },
                    player2: {
                        hand: ['captain hook_forceful duelist', 'fire the cannons!']
                    }
                });
            });

            it('should not trigger ability when both players have same number of cards', function () {
                const { context } = contextRef;

                const initialHandCount = context.player1.hand.length; // 2 cards
                const opponentHandCount = context.player2.hand.length; // 2 cards

                expect(initialHandCount).toBe(opponentHandCount);

                // Pass to end turn
                context.player1.passAction();

                // Should NOT be prompted for the ability since both have same cards
                expect(context.player1).not.toHaveEnabledPromptButtons([
                    'Trigger',
                    'Pass'
                ]);

                // Hand count should remain the same
                expect(context.player1.hand.length).toBe(initialHandCount);
            });
        });

        describe('Clarabelle Light on Her Hooves [KEEP IN STEP] ability with insufficient deck', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['clarabelle_light on her hooves'],
                        hand: ['elsa_snow queen'],
                        deck: ['doc_bold knight'] // Only 1 card in deck but opponent has 4 more cards
                    },
                    player2: {
                        hand: ['captain hook_forceful duelist', 'fire the cannons!', 'be prepared', 'smash', 'smash']
                    }
                });
            });

            it('should draw all remaining cards when deck has fewer cards than needed', function () {
                const { context } = contextRef;

                const initialHandCount = context.player1.hand.length; // 1 card
                const deckCount = context.player1.deck.length; // 1 card

                // Pass to end turn
                context.player1.passAction();

                // Trigger the ability
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Trigger',
                    'Pass'
                ]);
                context.player1.clickPrompt('Trigger');

                // Should draw all available cards from deck (1 card)
                expect(context.player1.hand.length).toBe(initialHandCount + deckCount);
                expect(context.player1.deck.length).toBe(0);
            });
        });

        describe('Clarabelle Light on Her Hooves [KEEP IN STEP] ability only triggers on own turn', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['clarabelle_light on her hooves'],
                        hand: ['elsa_snow queen', 'doc_bold knight', 'pete_games referee', 'basil_practiced detective'],
                        deck: ['stitch_carefree surfer']
                    },
                    player2: {
                        hand: ['captain hook_forceful duelist']
                    }
                });
            });

            it('should not trigger during opponent\'s turn', function () {
                const { context } = contextRef;

                // Player 1 passes their turn
                context.player1.passAction();

                // Now it's player 2's turn - they have fewer cards (1 vs 4)
                // Player 2 passes their turn
                context.player2.passAction();

                // At end of player 2's turn, player 1 should NOT be prompted
                // (even though now player 2 has fewer cards)
                expect(context.player1).not.toHaveEnabledPromptButtons([
                    'Trigger',
                    'Pass'
                ]);
            });
        });
    });
});
