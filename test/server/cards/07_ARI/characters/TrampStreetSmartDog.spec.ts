describe('Tramp Street-Smart Dog', function() {
    integration(function(contextRef) {
        describe('Tramp Street-Smart Dog\'s ability [NOW IT\'S A PARTY] For each character you have in play, you pay 1 <LORE> less to play this character.', function() {
            describe('when no other characters are in play', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['tramp_street-smart dog'],
                        },
                        player2: {
                            character: ['pete_games referee']
                        }
                    });
                });

                it('should cost full price when no other characters are in play', function () {
                    const { context } = contextRef;

                    // Tramp costs 7, with no discount should need 7 ink
                    context.player1.clickCard(context.trampStreetsmartDog);
                    expect(context.player1).toHaveExactPromptButtons([
                        'Play Tramp',
                        'Ink',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Play Tramp');

                    // Should have paid 7 ink
                    expect(context.player1.exertedInkCount).toBe(7);
                    expect(context.trampStreetsmartDog).toBeInZone('character');
                });
            });

            describe('when one other character is in play', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['basil_practiced detective'],
                            hand: ['tramp_street-smart dog'],
                        },
                        player2: {
                            character: ['pete_games referee']
                        }
                    });
                });

                it('should cost 1 less when one other character is in play', function () {
                    const { context } = contextRef;

                    // Tramp costs 7, with 1 discount should need 6 ink
                    context.player1.clickCard(context.trampStreetsmartDog);
                    expect(context.player1).toHaveExactPromptButtons([
                        'Play Tramp',
                        'Ink',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Play Tramp');

                    // Should have paid 6 ink (7 - 1 discount)
                    expect(context.player1.exertedInkCount).toBe(6);
                    expect(context.trampStreetsmartDog).toBeInZone('character');
                });
            });

            describe('when multiple characters are in play', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['basil_practiced detective', 'doc_bold knight'],
                            hand: ['tramp_street-smart dog'],
                            inkwell: ['elsa_snow queen', 'doc_bold knight', 'basil_practiced detective', 'genie_wish fulfilled', 'hades_infernal schemer', 'captain hook_forceful duelist']
                        },
                        player2: {
                            character: ['pete_games referee']
                        }
                    });
                });

                it('should cost less for each character in play', function () {
                    const { context } = contextRef;

                    // Tramp costs 7, with 2 discount should need 5 ink
                    context.player1.clickCard(context.trampStreetsmartDog);
                    expect(context.player1).toHaveExactPromptButtons([
                        'Play Tramp',
                        'Ink',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Play Tramp');

                    // Should have paid 5 ink (7 - 2 discount)
                    expect(context.player1.exertedInkCount).toBe(5);
                    expect(context.trampStreetsmartDog).toBeInZone('character');
                });
            });
        });

        describe('Tramp Street-Smart Dog\'s ability [HOW\'S PICKINGS?] When you play this character, you may draw a card for each other character you have in play, then choose and discard that many cards.', function() {
            describe('when there are other characters in play', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['basil_practiced detective', 'doc_bold knight'],
                            hand: ['tramp_street-smart dog', 'elsa_snow queen', 'pete_games referee'],
                            deck: ['genie_wish fulfilled', 'hades_infernal schemer', 'captain hook_forceful duelist']
                        },
                        player2: {
                            character: ['lady_decisive dog']
                        }
                    });
                });

                it('should draw and discard cards equal to number of other characters', function () {
                    const { context } = contextRef;

                    const initialHandSize = context.player1.hand.length;
                    const initialDeckSize = context.player1.deck.length;

                    // Play Tramp
                    context.player1.clickCard(context.trampStreetsmartDog);
                    context.player1.clickPrompt('Play Tramp');

                    // Ability should trigger (optional)
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Trigger',
                        'Pass'
                    ]);
                    context.player1.clickPrompt('Trigger');

                    // Should draw 2 cards (2 other characters: Basil and Doc)
                    expect(context.player1.hand.length).toBe(initialHandSize + 2 - 1); // +2 drawn, -1 Tramp played
                    expect(context.player1.deck.length).toBe(initialDeckSize - 2);

                    // Should prompt to discard 2 cards
                    expect(context.player1).toHavePrompt('Choose 2 cards to discard for Tramp Street-Smart Dog\'s effect');
                    expect(context.player1).toBeAbleToSelectAllOf([context.elsaSnowQueen, context.peteGamesReferee, context.genieWishFulfilled, context.hadesInfernalSchemer]);

                    // Discard 2 cards
                    context.player1.clickCard(context.elsaSnowQueen);
                    context.player1.clickCard(context.peteGamesReferee);
                    context.player1.clickPrompt('Done');

                    // Cards should be discarded
                    expect(context.elsaSnowQueen).toBeInZone('discard');
                    expect(context.peteGamesReferee).toBeInZone('discard');
                    expect(context.player1.hand.length).toBe(initialHandSize - 1); // -1 Tramp played, +2 drawn, -2 discarded
                });
            });

            describe('when there are no other characters in play', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['tramp_street-smart dog'],
                            deck: ['genie_wish fulfilled'],
                        },
                        player2: {
                            character: ['pete_games referee']
                        }
                    });
                });

                it('should not draw or discard when there are no other characters', function () {
                    const { context } = contextRef;

                    const initialHandSize = context.player1.hand.length;
                    const initialDeckSize = context.player1.deck.length;

                    // Play Tramp
                    context.player1.clickCard(context.trampStreetsmartDog);
                    context.player1.clickPrompt('Play Tramp');

                    // Ability should trigger (optional)
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Trigger',
                        'Pass'
                    ]);
                    context.player1.clickPrompt('Trigger');

                    // Should not draw or discard (0 other characters)
                    expect(context.player1.hand.length).toBe(initialHandSize - 1); // -1 Tramp played
                    expect(context.player1.deck.length).toBe(initialDeckSize);
                });
            });

            describe('when ability is optional', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['basil_practiced detective'],
                            hand: ['tramp_street-smart dog'],
                            deck: ['genie_wish fulfilled'],
                            inkwell: ['elsa_snow queen', 'doc_bold knight', 'basil_practiced detective', 'genie_wish fulfilled', 'hades_infernal schemer', 'captain hook_forceful duelist']
                        },
                        player2: {
                            character: ['pete_games referee']
                        }
                    });
                });

                it('should allow passing without triggering the ability', function () {
                    const { context } = contextRef;

                    const initialHandSize = context.player1.hand.length;
                    const initialDeckSize = context.player1.deck.length;

                    // Play Tramp
                    context.player1.clickCard(context.trampStreetsmartDog);
                    context.player1.clickPrompt('Play Tramp');

                    // Ability should trigger (optional)
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Trigger',
                        'Pass'
                    ]);
                    // Pass without triggering
                    context.player1.clickPrompt('Pass');

                    // Should not draw or discard
                    expect(context.player1.hand.length).toBe(initialHandSize - 1); // -1 Tramp played
                    expect(context.player1.deck.length).toBe(initialDeckSize);
                    expect(context.trampStreetsmartDog).toBeInZone('character');
                });
            });
        });
    });
});

