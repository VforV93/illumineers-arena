describe('Dumptruck Karnage\'s Second Mate', function() {
    integration(function(contextRef) {
        describe('Dumptruck\'s ability [LET ME AT \'EM] When you play this character, you may deal 1 damage to chosen character.', function() {
            describe('when Dumptruck is played and chooses to deal damage', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['dumptruck_karnage\'s second mate'],
                            inkwell: 1
                        },
                        player2: {
                            character: ['mickey mouse_giant mouse']
                        }
                    });
                });

                it('should deal 1 damage to the chosen character', function () {
                    const { context } = contextRef;

                    const mickey = context.mickeyMouseGiantMouse;
                    const initialMickeyDamage = mickey.damage;

                    // Play Dumptruck
                    context.player1.clickCard(context.dumptruckKarnagesSecondMate);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Play Dumptruck',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Play Dumptruck');

                    // Should prompt to select a character to damage
                    expect(context.player1).toBeAbleToSelectExactly([
                        context.dumptruckKarnagesSecondMate,
                        context.mickeyMouseGiantMouse
                    ]);
                    context.player1.clickCard(mickey);

                    // Mickey should have 1 damage
                    expect(mickey.damage).toBe(initialMickeyDamage + 1);
                    expect(context.dumptruckKarnagesSecondMate).toBeInZone('character');
                });
            });

            describe('when Dumptruck is played and chooses not to deal damage', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['dumptruck_karnage\'s second mate'],
                            inkwell: 1
                        },
                        player2: {
                            character: ['mickey mouse_giant mouse']
                        }
                    });
                });

                it('should not deal damage when passing', function () {
                    const { context } = contextRef;

                    const mickey = context.mickeyMouseGiantMouse;
                    const initialMickeyDamage = mickey.damage;

                    // Play Dumptruck
                    context.player1.clickCard(context.dumptruckKarnagesSecondMate);
                    context.player1.clickPrompt('Play Dumptruck');

                    // Pass the optional ability
                    context.player1.clickPrompt('Choose nothing');

                    // Mickey should have no damage
                    expect(mickey.damage).toBe(initialMickeyDamage);
                    expect(context.dumptruckKarnagesSecondMate).toBeInZone('character');
                });
            });
        });
    });
});
