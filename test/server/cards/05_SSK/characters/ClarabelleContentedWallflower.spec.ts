describe('Clarabelle - Contented Wallflower', function() {
    integration(function(contextRef) {
        describe('Clarabelle Contented Wallflower\'s [ONE STEP BEHIND] ability, when you play this character, if an opponent has more cards in their hand than you, you may draw a card', function() {
            describe('when opponent has more cards in hand', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['clarabelle_contented wallflower'],
                            deck: ['doc_bold knight', 'pete_games referee']
                        },
                        player2: {
                            hand: ['elsa_snow queen', 'basil_practiced detective', 'captain hook_forceful duelist']
                        }
                    });
                });

                it('should allow player to draw a card when opponent has more cards', function () {
                    const { context } = contextRef;

                    const initialHandCount = context.player1.hand.length;

                    // Play Clarabelle Contented Wallflower
                    context.player1.clickCard(context.clarabelleContentedWallflower);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Play Clarabelle',
                        'Ink',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Play Clarabelle');

                    // Player should be prompted for the optional ability
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Trigger',
                        'Pass'
                    ]);
                    context.player1.clickPrompt('Trigger');

                    // Verify 1 card was drawn (initialHandCount - 1 for playing Clarabelle + 1 for drawing)
                    expect(context.player1.hand.length).toBe(initialHandCount);
                    expect(context.clarabelleContentedWallflower).toBeInZone('character');
                });

                it('should allow player to decline drawing a card when opponent has more cards', function () {
                    const { context } = contextRef;

                    const initialHandCount = context.player1.hand.length;

                    // Play Clarabelle Contented Wallflower
                    context.player1.clickCard(context.clarabelleContentedWallflower);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Play Clarabelle',
                        'Ink',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Play Clarabelle');

                    // Player should be prompted for the optional ability
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Trigger',
                        'Pass'
                    ]);
                    context.player1.clickPrompt('Pass');

                    // Verify no cards were drawn (initialHandCount - 1 for playing Clarabelle)
                    expect(context.player1.hand.length).toBe(initialHandCount - 1);
                    expect(context.clarabelleContentedWallflower).toBeInZone('character');
                });
            });

            describe('when opponent has same or fewer cards in hand', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['clarabelle_contented wallflower', 'elsa_snow queen'],
                            deck: ['doc_bold knight', 'pete_games referee']
                        },
                        player2: {
                            hand: ['basil_practiced detective']
                        }
                    });
                });

                it('should not trigger the ability when opponent has fewer cards', function () {
                    const { context } = contextRef;

                    const initialHandCount = context.player1.hand.length;

                    // Play Clarabelle Contented Wallflower
                    context.player1.clickCard(context.clarabelleContentedWallflower);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Play Clarabelle',
                        'Ink',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Play Clarabelle');

                    // Verify Clarabelle is in play but no draw prompt appeared (initialHandCount - 1 for playing Clarabelle)
                    expect(context.clarabelleContentedWallflower).toBeInZone('character');

                    // Player should not be prompted for the optional ability
                    expect(context.player1).not.toHaveEnabledPromptButtons([
                        'Trigger',
                        'Pass'
                    ]);

                    expect(context.player1.hand.length).toBe(initialHandCount - 1);
                });
            });

            describe('when opponent has exactly same number of cards', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['clarabelle_contented wallflower', 'elsa_snow queen', 'doc_bold knight'],
                            deck: ['pete_games referee']
                        },
                        player2: {
                            hand: ['basil_practiced detective', 'captain hook_forceful duelist']
                        }
                    });
                });

                it('should not trigger the ability when opponent has same number of cards', function () {
                    const { context } = contextRef;

                    const initialHandCount = context.player1.hand.length;

                    // Play Clarabelle Contented Wallflower
                    context.player1.clickCard(context.clarabelleContentedWallflower);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Play Clarabelle',
                        'Ink',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Play Clarabelle');

                    // Verify Clarabelle is in play and no card was drawn (initialHandCount - 1 for playing Clarabelle)
                    expect(context.clarabelleContentedWallflower).toBeInZone('character');
                    expect(context.player1.hand.length).toBe(initialHandCount - 1);
                });
            });
        });
    });
});
