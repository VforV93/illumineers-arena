describe('Della\'s Moon Lullaby', function() {
    integration(function(contextRef) {
        describe('Della\'s Moon Lullaby\'s ability, Chosen opposing character gets -2<STRENGTH> until the start of your next turn. Draw a card.', function() {
            // "Multiple opposing characters" is a sibling suite with its own single beforeEach — nested
            // beforeEach + undo skips the inner setupTestAsync after the first snapshot.

            describe('single opposing character', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['della\'s moon lullaby'],
                            deck: ['basil_practiced detective']
                        },
                        player2: {
                            character: ['elsa_snow queen']
                        }
                    });
                });

                it('should allow choosing both effects: draw a card and give -2 strength', function () {
                    const { context } = contextRef;

                    const initialHandSize = context.player1.hand.length;
                    const initialDeckSize = context.player1.deck.length;
                    const initialStrength = context.elsaSnowQueen.getStrength();

                    // Play Della's Moon Lullaby
                    context.player1.clickCard(context.dellasMoonLullaby);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Play Della\'s Moon Lullaby',
                        'Ink',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Play Della\'s Moon Lullaby');

                    // Should prompt for modal choices
                    expect(context.player1).toHaveExactPromptButtons([
                        'Draw a card',
                        'Opposing character gets -2<STRENGTH>'
                    ]);

                    // Choose both effects (amountOfChoices: 2)
                    context.player1.clickPrompt('Draw a card');
                    expect(context.player1).toHaveExactPromptButtons([
                        'Opposing character gets -2<STRENGTH>'
                    ]);
                    context.player1.clickPrompt('Opposing character gets -2<STRENGTH>');

                    // Should prompt to select opposing character
                    expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen]);
                    context.player1.clickCard(context.elsaSnowQueen);

                    // Should have drawn a card
                    expect(context.player1.hand.length).toBe(initialHandSize); // -1 Della's Moon Lullaby played, +1 drawn
                    expect(context.player1.deck.length).toBe(initialDeckSize - 1);

                    // Elsa should have -2 strength
                    expect(context.elsaSnowQueen.getStrength()).toBe(initialStrength - 2);
                });

                it('should allow choosing effects in different order', function () {
                    const { context } = contextRef;

                    const initialStrength = context.elsaSnowQueen.getStrength();
                    const initialDeckSize = context.player1.deck.length;

                    // Play Della's Moon Lullaby
                    context.player1.clickCard(context.dellasMoonLullaby);
                    context.player1.clickPrompt('Play Della\'s Moon Lullaby');

                    // Choose effects in reverse order
                    context.player1.clickPrompt('Opposing character gets -2<STRENGTH>');
                    expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen]);
                    context.player1.clickCard(context.elsaSnowQueen);

                    expect(context.player1).toHaveExactPromptButtons([
                        'Draw a card'
                    ]);
                    context.player1.clickPrompt('Draw a card');

                    // Elsa should have -2 strength
                    expect(context.elsaSnowQueen.getStrength()).toBe(initialStrength - 2);
                    // Should have drawn a card (deck size should have decreased)
                    expect(context.player1.deck.length).toBe(initialDeckSize - 1);
                });

                it('should apply -2 strength until start of next turn', function () {
                    const { context } = contextRef;

                    const initialStrength = context.elsaSnowQueen.getStrength();

                    // Play Della's Moon Lullaby
                    context.player1.clickCard(context.dellasMoonLullaby);
                    context.player1.clickPrompt('Play Della\'s Moon Lullaby');

                    // Choose both effects
                    context.player1.clickPrompt('Draw a card');
                    context.player1.clickPrompt('Opposing character gets -2<STRENGTH>');
                    context.player1.clickCard(context.elsaSnowQueen);

                    // Elsa should have -2 strength
                    expect(context.elsaSnowQueen.getStrength()).toBe(initialStrength - 2);

                    // Pass turn
                    context.player1.passAction();
                    expect(context.elsaSnowQueen.getStrength()).toBe(initialStrength - 2);

                    context.player2.passAction();

                    // At start of player1's next turn, strength should return to normal
                    expect(context.elsaSnowQueen.getStrength()).toBe(initialStrength);
                });
            });

            describe('when there are multiple opposing characters', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['della\'s moon lullaby'],
                            deck: ['basil_practiced detective']
                        },
                        player2: {
                            character: ['elsa_snow queen', 'pete_games referee']
                        }
                    });
                });

                it('should allow choosing which opposing character gets -2 strength', function () {
                    const { context } = contextRef;

                    const elsaInitialStrength = context.elsaSnowQueen.getStrength();
                    const peteInitialStrength = context.peteGamesReferee.getStrength();

                    // Play Della's Moon Lullaby
                    context.player1.clickCard(context.dellasMoonLullaby);
                    context.player1.clickPrompt('Play Della\'s Moon Lullaby');

                    // Choose both effects
                    context.player1.clickPrompt('Draw a card');
                    context.player1.clickPrompt('Opposing character gets -2<STRENGTH>');

                    // Should be able to select either opposing character
                    expect(context.player1).toBeAbleToSelectAllOf([context.elsaSnowQueen, context.peteGamesReferee]);
                    context.player1.clickCard(context.peteGamesReferee);

                    // Pete should have -2 strength, Elsa should be unchanged
                    expect(context.peteGamesReferee.getStrength()).toBe(peteInitialStrength - 2);
                    expect(context.elsaSnowQueen.getStrength()).toBe(elsaInitialStrength);
                });
            });
        });
    });
});

