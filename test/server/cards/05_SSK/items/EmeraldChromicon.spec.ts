describe('Emerald Chromicon', function() {
    integration(function(contextRef) {
        describe('Emerald Chromicon\'s ability [EMERALD LIGHT] During opponents\' turns, whenever one of your characters is banished, you may return chosen character to their player\'s hand.', function() {
            describe('when a character is banished during opponent\'s turn', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            item: ['emerald chromicon'],
                            character: ['basil_practiced detective']
                        },
                        player2: {
                            character: ['elsa_snow queen'],
                            hand: ['fire the cannons!']
                        }
                    });
                });

                it('should trigger when opponent banishes your character during their turn', function () {
                    const { context } = contextRef;

                    const fireTheCannons = context.fireTheCannons;
                    // Pass to player2's turn
                    context.player1.passAction();

                    // Player2 uses Fire the Cannons! to banish player1's character
                    context.player2.clickCard(fireTheCannons);
                    context.player2.clickPrompt('Play Fire the Cannons!');
                    expect(context.player2).toBeAbleToSelectExactly([context.basilPracticedDetective, context.elsaSnowQueen]);
                    context.player2.clickCard(context.basilPracticedDetective);

                    // Emerald Chromicon ability should trigger for player1
                    expect(context.player1).toHaveEnabledPromptButtons(['Choose nothing']);
                    expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen]);

                    expect(context.player1).toHavePrompt('[EMERALD LIGHT] During opponents\' turns, whenever one of your characters is banished, you may return chosen character to their player\'s hand.');

                    // Should be able to select a character to return to hand
                    context.player1.clickCard(context.elsaSnowQueen);
                    expect(context.basilPracticedDetective).toBeInZone('discard');
                    expect(context.elsaSnowQueen).toBeInZone('hand');
                });

                it('should be optional and allow passing', function () {
                    const { context } = contextRef;

                    const fireTheCannons = context.fireTheCannons;
                    context.player1.passAction();

                    // Player2 uses Fire the Cannons! to banish player1's character
                    context.player2.clickCard(fireTheCannons);
                    context.player2.clickPrompt('Play Fire the Cannons!');
                    expect(context.player2).toBeAbleToSelectExactly([context.basilPracticedDetective, context.elsaSnowQueen]);
                    context.player2.clickCard(context.basilPracticedDetective);

                    // Emerald Chromicon ability should trigger for player1
                    expect(context.player1).toHaveEnabledPromptButtons(['Choose nothing']);
                    expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen]);

                    expect(context.player1).toHavePrompt('[EMERALD LIGHT] During opponents\' turns, whenever one of your characters is banished, you may return chosen character to their player\'s hand.');
                    context.player1.clickPrompt('Choose nothing');
                });
            });

            describe('when a character is banished during your own turn', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            item: ['emerald chromicon'],
                            character: ['basil_practiced detective'],
                            hand: ['fire the cannons!']
                        },
                        player2: {
                            character: [],
                            hand: ['strength of a raging fire']
                        }
                    });
                });

                it('should not trigger when you banish your own character during your turn', function () {
                    const { context } = contextRef;

                    // Player1 banishes their own character using Fire the Cannons!
                    context.player1.clickCard(context.fireTheCannons);
                    context.player1.clickPrompt('Play Fire the Cannons!');
                    expect(context.player1).toBeAbleToSelectAllOf([context.basilPracticedDetective]);
                    context.player1.clickCard(context.basilPracticedDetective);

                    // Emerald Chromicon ability should NOT trigger (it's player1's turn, not opponent's)
                    // Basil should be banished without triggering the ability
                    expect(context.basilPracticedDetective).toBeInZone('discard');
                    expect(context.player1).not.toHavePrompt('[EMERALD LIGHT] During opponents\' turns, whenever one of your characters is banished, you may return chosen character to their player\'s hand.');
                });
            });

            describe('when an opponent\'s character is banished', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            item: ['emerald chromicon'],
                            character: ['basil_practiced detective'],
                        },
                        player2: {
                            character: [{ card: 'elsa_snow queen', damage: 1 }],
                            hand: ['fire the cannons!']
                        }
                    });
                });

                it('should not trigger when an opponent\'s character is banished during their turn', function () {
                    const { context } = contextRef;

                    context.player1.passAction();

                    context.player2.clickCard(context.fireTheCannons);
                    context.player2.clickPrompt('Play Fire the Cannons!');
                    expect(context.player2).toBeAbleToSelectExactly([context.basilPracticedDetective, context.elsaSnowQueen]);
                    context.player2.clickCard(context.elsaSnowQueen);

                    // Emerald Chromicon ability should NOT trigger (opponent's character was banished, not player1's)
                    expect(context.elsaSnowQueen).toBeInZone('discard');
                    expect(context.player1).not.toHavePrompt('[EMERALD LIGHT] During opponents\' turns, whenever one of your characters is banished, you may return chosen character to their player\'s hand.');
                });
            });
        });
    });
});

