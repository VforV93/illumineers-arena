describe('Finnick Tiny Terror', function() {
    integration(function(contextRef) {
        describe('Finnick Tiny Terror\'s ability, [YOU BETTER RUN] When you play this character, you may pay 2 to return chosen opposing character with 2 or less to their player\'s hand.', function() {
            describe('when playing Finnick with valid targets', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['finnick_tiny terror'],
                            inkwell: 5
                        },
                        player2: {
                            character: ['basil_practiced detective', 'pete_games referee']
                        }
                    });
                });

                it('should allow paying 2 to return an opposing character with 2 or less strength to their hand', function () {
                    const { context } = contextRef;

                    const initialHandCount = context.player2.hand.length;

                    // Play Finnick
                    context.player1.clickCard(context.finnickTinyTerror);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Play Finnick',
                        'Ink',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Play Finnick');
                    expect(context.player1.exertedInkCount).toBe(1);

                    // Should be able to select only Basil (strength 2), not Pete (strength 3)
                    expect(context.player1).toBeAbleToSelectExactly([context.basilPracticedDetective]);
                    context.player1.clickCard(context.basilPracticedDetective);

                    // Should have paid 2 additional ink (total 3 exerted: 1 for Finnick + 2 for ability)
                    expect(context.player1.exertedInkCount).toBe(3);

                    // Verify Basil was returned to hand
                    expect(context.basilPracticedDetective).toBeInZone('hand');
                    expect(context.player2.hand.length).toBe(initialHandCount + 1);

                    // Verify Finnick is in play
                    expect(context.finnickTinyTerror).toBeInZone('character');
                });

                it('should allow declining the optional ability', function () {
                    const { context } = contextRef;

                    const initialHandCount = context.player2.hand.length;

                    // Play Finnick
                    context.player1.clickCard(context.finnickTinyTerror);
                    context.player1.clickPrompt('Play Finnick');
                    expect(context.player1.exertedInkCount).toBe(1);

                    // Decline the ability
                    context.player1.clickPrompt('Pass');

                    // Should not have paid the additional 2 ink
                    expect(context.player1.exertedInkCount).toBe(1);

                    // Verify no character was returned to hand
                    expect(context.basilPracticedDetective).toBeInZone('character');
                    expect(context.peteGamesReferee).toBeInZone('character');
                    expect(context.player2.hand.length).toBe(initialHandCount);

                    // Verify Finnick is in play
                    expect(context.finnickTinyTerror).toBeInZone('character');
                });
            });

            describe('when playing Finnick with no valid targets', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['finnick_tiny terror'],
                            inkwell: 5
                        },
                        player2: {
                            character: ['pete_games referee', 'doc_bold knight']
                        }
                    });
                });

                it('should not prompt for the ability when there are no valid targets', function () {
                    const { context } = contextRef;

                    // Play Finnick
                    context.player1.clickCard(context.finnickTinyTerror);
                    context.player1.clickPrompt('Play Finnick');
                    expect(context.player1.exertedInkCount).toBe(1);

                    // Should not be prompted for the ability since there are no valid targets
                    // (Pete has 3 strength, Doc has 3 strength, both > 2)
                    expect(context.finnickTinyTerror).toBeInZone('character');
                    expect(context.peteGamesReferee).toBeInZone('character');
                    expect(context.docBoldKnight).toBeInZone('character');
                });
            });

            describe('when playing Finnick with a character with exactly 2 strength', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['finnick_tiny terror'],
                            inkwell: 5
                        },
                        player2: {
                            character: ['elsa_snow queen']
                        }
                    });
                });

                it('should be able to target a character with exactly 2 strength', function () {
                    const { context } = contextRef;

                    const initialHandCount = context.player2.hand.length;

                    // Play Finnick
                    context.player1.clickCard(context.finnickTinyTerror);
                    context.player1.clickPrompt('Play Finnick');

                    // Should be able to select Elsa (strength 2)
                    expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen]);
                    context.player1.clickCard(context.elsaSnowQueen);

                    // Verify Elsa was returned to hand
                    expect(context.elsaSnowQueen).toBeInZone('hand');
                    expect(context.player2.hand.length).toBe(initialHandCount + 1);

                    // Verify Finnick is in play
                    expect(context.finnickTinyTerror).toBeInZone('character');
                    expect(context.player1.exertedInkCount).toBe(3);
                });
            });

            describe('when playing Finnick without enough ink', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['finnick_tiny terror'],
                            inkwell: 2
                        },
                        player2: {
                            character: ['basil_practiced detective']
                        }
                    });
                });

                it('should not allow using the ability if player does not have enough ink', function () {
                    const { context } = contextRef;

                    // Play Finnick (costs 1)
                    context.player1.clickCard(context.finnickTinyTerror);
                    context.player1.clickPrompt('Play Finnick');
                    expect(context.player1.exertedInkCount).toBe(1);

                    // Should not be able to select Elsa (strength 2)
                    expect(context.player1).toBeAbleToSelectNoneOf([context.basilPracticedDetective]);

                    // Should not be prompted for the ability since player only has 1 ink left (needs 2)
                    expect(context.finnickTinyTerror).toBeInZone('character');
                    expect(context.basilPracticedDetective).toBeInZone('character');
                });
            });
        });
    });
});

