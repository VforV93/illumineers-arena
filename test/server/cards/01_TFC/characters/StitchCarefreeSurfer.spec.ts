describe('Stitch Carefree Surfer', function() {
    integration(function(contextRef) {
        describe('Stitch Carefree Surfer\'s [OHANA] ability, when you play this character, if you have 2 or more other characters in play, you may draw 2 cards', function() {
            describe('when you have 2 or more other characters in play', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['elsa_snow queen', 'basil_practiced detective'],
                            hand: ['stitch_carefree surfer'],
                            deck: ['doc_bold knight', 'pete_games referee', 'be prepared']
                        },
                        player2: {
                            character: []
                        }
                    });
                });

                it('should allow player to draw 2 cards when the condition is met', function () {
                    const { context } = contextRef;

                    const initialHandCount = context.player1.hand.length;

                    // Play Stitch Carefree Surfer
                    context.player1.clickCard(context.stitchCarefreeSurfer);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Play Stitch',
                        'Ink',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Play Stitch');

                    // Player should be prompted for the optional ability
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Trigger',
                        'Pass'
                    ]);
                    context.player1.clickPrompt('Trigger');

                    // Verify 2 cards were drawn (initialHandCount - 1 for playing Stitch + 2 for drawing)
                    expect(context.player1.hand.length).toBe(initialHandCount + 1);
                    expect(context.stitchCarefreeSurfer).toBeInZone('character');
                });

                it('should allow player to decline drawing 2 cards when the condition is met', function () {
                    const { context } = contextRef;

                    const initialHandCount = context.player1.hand.length;

                    // Play Stitch Carefree Surfer
                    context.player1.clickCard(context.stitchCarefreeSurfer);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Play Stitch',
                        'Ink',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Play Stitch');

                    // Player should be prompted for the optional ability
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Trigger',
                        'Pass'
                    ]);
                    context.player1.clickPrompt('Pass');

                    // Verify no cards were drawn (initialHandCount - 1 for playing Stitch)
                    expect(context.player1.hand.length).toBe(initialHandCount - 1);
                    expect(context.stitchCarefreeSurfer).toBeInZone('character');
                });
            });

            describe('when you have fewer than 2 other characters in play', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['elsa_snow queen'],
                            hand: ['stitch_carefree surfer'],
                            deck: ['doc_bold knight', 'pete_games referee', 'be prepared']
                        },
                        player2: {
                            character: []
                        }
                    });
                });

                it('should not trigger the ability when you have only 1 other character', function () {
                    const { context } = contextRef;

                    const initialHandCount = context.player1.hand.length;

                    // Play Stitch Carefree Surfer
                    context.player1.clickCard(context.stitchCarefreeSurfer);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Play Stitch',
                        'Ink',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Play Stitch');

                    // Verify Stitch is in play but no draw prompt appeared (initialHandCount - 1 for playing Stitch)
                    expect(context.stitchCarefreeSurfer).toBeInZone('character');

                    // Player should not be prompted for the optional ability
                    expect(context.player1).not.toHaveEnabledPromptButtons([
                        'Trigger',
                        'Pass'
                    ]);

                    expect(context.player1.hand.length).toBe(initialHandCount - 1);
                });
            });

            describe('when you have no other characters in play', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: [],
                            hand: ['stitch_carefree surfer'],
                            deck: ['doc_bold knight', 'pete_games referee', 'be prepared']
                        },
                        player2: {
                            character: []
                        }
                    });
                });

                it('should not trigger the ability when you have no other characters', function () {
                    const { context } = contextRef;

                    const initialHandCount = context.player1.hand.length;

                    // Play Stitch Carefree Surfer
                    context.player1.clickCard(context.stitchCarefreeSurfer);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Play Stitch',
                        'Ink',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Play Stitch');

                    // Verify Stitch is in play but no draw prompt appeared (initialHandCount - 1 for playing Stitch)
                    expect(context.stitchCarefreeSurfer).toBeInZone('character');

                    // Player should not be prompted for the optional ability
                    expect(context.player1).not.toHaveEnabledPromptButtons([
                        'Trigger',
                        'Pass'
                    ]);

                    expect(context.player1.hand.length).toBe(initialHandCount - 1);
                });
            });
        });
    });
});

