describe('Vincenzo Santorini The Explosives Expert', function() {
    integration(function(contextRef) {
        describe('Vincenzo Santorini\'s ability [I JUST LIKE TO BLOW THINGS UP] When you play this character, you may deal 3 damage to chosen character.', function() {
            describe('when Vincenzo Santorini is played and chooses to deal damage', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['vincenzo santorini_the explosives expert'],
                            inkwell: 7
                        },
                        player2: {
                            character: ['mickey mouse_giant mouse'] // 10 willpower, survives 3 damage
                        }
                    });
                });

                it('should deal 3 damage to the chosen character', function () {
                    const { context } = contextRef;

                    const mickey = context.mickeyMouseGiantMouse;
                    const initialMickeyDamage = mickey.damage;

                    // Play Vincenzo Santorini
                    context.player1.clickCard(context.vincenzoSantoriniTheExplosivesExpert);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Play Vincenzo Santorini',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Play Vincenzo Santorini');

                    // Should prompt to select a character to damage (including Vincenzo himself)
                    expect(context.player1).toBeAbleToSelectExactly([
                        context.vincenzoSantoriniTheExplosivesExpert,
                        context.mickeyMouseGiantMouse
                    ]);
                    context.player1.clickCard(mickey);

                    // Mickey should have 3 damage
                    expect(mickey.damage).toBe(initialMickeyDamage + 3);
                    expect(context.vincenzoSantoriniTheExplosivesExpert).toBeInZone('character');
                });
            });

            describe('when Vincenzo Santorini is played and chooses not to deal damage', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['vincenzo santorini_the explosives expert'],
                            inkwell: 7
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

                    // Play Vincenzo Santorini
                    context.player1.clickCard(context.vincenzoSantoriniTheExplosivesExpert);
                    context.player1.clickPrompt('Play Vincenzo Santorini');

                    // Pass the optional ability
                    context.player1.clickPrompt('Choose nothing');

                    // Mickey should have no damage
                    expect(mickey.damage).toBe(initialMickeyDamage);
                    expect(context.vincenzoSantoriniTheExplosivesExpert).toBeInZone('character');
                });
            });

            describe('when Vincenzo Santorini is played and can target own characters', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['vincenzo santorini_the explosives expert'],
                            character: ['doc_bold knight'],
                            inkwell: 7
                        },
                        player2: {
                            character: ['mickey mouse_giant mouse']
                        }
                    });
                });

                it('should be able to target own characters', function () {
                    const { context } = contextRef;

                    const doc = context.docBoldKnight;
                    const mickey = context.mickeyMouseGiantMouse;

                    // Play Vincenzo Santorini
                    context.player1.clickCard(context.vincenzoSantoriniTheExplosivesExpert);
                    context.player1.clickPrompt('Play Vincenzo Santorini');

                    // Should be able to select both own and opponent's characters (including Vincenzo)
                    expect(context.player1).toBeAbleToSelectExactly([
                        context.docBoldKnight,
                        context.vincenzoSantoriniTheExplosivesExpert,
                        context.mickeyMouseGiantMouse
                    ]);
                    context.player1.clickCard(doc);

                    // Doc has 3 willpower, so 3 damage is lethal - should be banished
                    expect(doc).toBeInZone('discard');
                    expect(context.vincenzoSantoriniTheExplosivesExpert).toBeInZone('character');
                });
            });
        });
    });
});
