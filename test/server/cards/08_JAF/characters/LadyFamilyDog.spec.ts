describe('Lady Family Dog', function() {
    integration(function(contextRef) {
        describe('Lady Family Dog\'s ability [SOMEONE TO CARE FOR] When you play this character, you may play a character with cost 2 or less for free.', function() {
            describe('when there is a valid character in hand', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['lady_family dog', 'basil_practiced detective', 'pete_games referee'],
                        },
                        player2: {
                            character: ['genie_wish fulfilled']
                        }
                    });
                });

                it('should allow playing a character with cost 2 or less for free', function () {
                    const { context } = contextRef;

                    const initialExertedInk = context.player1.exertedInkCount;

                    // Play Lady Family Dog
                    context.player1.clickCard(context.ladyFamilyDog);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Play Lady',
                        'Ink',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Play Lady');

                    expect(context.player1).toHaveEnabledPromptButtons(['Choose nothing']);

                    // Should be able to select a character with cost 2 or less
                    expect(context.player1).toBeAbleToSelectExactly([context.basilPracticedDetective]);
                    expect(context.player1).not.toBeAbleToSelectExactly([context.peteGamesReferee]);
                    context.player1.clickCard(context.basilPracticedDetective);

                    // Basil should be played for free
                    expect(context.basilPracticedDetective).toBeInZone('character');
                    expect(context.ladyFamilyDog).toBeInZone('character');
                    // Should only have paid ink for Lady (3 ink), not for Basil
                    expect(context.player1.exertedInkCount).toBe(initialExertedInk + 3); // 3 ink for Lady
                });
            });

            describe('when there are multiple valid characters in hand', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['lady_family dog', 'basil_practiced detective', 'doc_bold knight'],
                        },
                        player2: {
                            character: ['pete_games referee']
                        }
                    });
                });

                it('should allow choosing which character to play', function () {
                    const { context } = contextRef;

                    // Play Lady Family Dog
                    context.player1.clickCard(context.ladyFamilyDog);
                    context.player1.clickPrompt('Play Lady');
                    expect(context.player1).toHavePrompt('[SOMEONE TO CARE FOR] When you play this character, you may play a character with cost 2 or less for free.');

                    expect(context.player1).toHaveEnabledPromptButtons(['Choose nothing']);

                    // Should be able to select a character with cost 2 or less
                    expect(context.player1).toBeAbleToSelectExactly([context.basilPracticedDetective, context.docBoldKnight]);
                    context.player1.clickCard(context.basilPracticedDetective);

                    // Doc should be played for free
                    expect(context.basilPracticedDetective).toBeInZone('character');
                    expect(context.ladyFamilyDog).toBeInZone('character');
                });
            });

            describe('when there are no valid characters in hand', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['lady_family dog', 'elsa_snow queen'], // Elsa costs more than 2
                        },
                        player2: {
                            character: ['pete_games referee']
                        }
                    });
                });

                it('should not allow playing characters with cost greater than 2', function () {
                    const { context } = contextRef;

                    // Play Lady Family Dog
                    context.player1.clickCard(context.ladyFamilyDog);
                    context.player1.clickPrompt('Play Lady');

                    expect(context.player1).not.toHavePrompt('[SOMEONE TO CARE FOR] When you play this character, you may play a character with cost 2 or less for free.');

                    // Only Lady should be in play
                    expect(context.ladyFamilyDog).toBeInZone('character');
                    expect(context.elsaSnowQueen).toBeInZone('hand');

                    // Player 1 Pass
                    context.player1.clickPrompt('Pass');
                });
            });
        });
    });
});

