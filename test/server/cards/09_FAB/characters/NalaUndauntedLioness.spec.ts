describe('Nala Undaunted Lioness', function() {
    integration(function(contextRef) {
        describe('Nala Undaunted Lioness\'s ability, [DETERMINED DIVERSION] While this character has no damage, she gets +1<LORE> and gains Resist +1', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['nala_undaunted lioness'],
                        hand: ['fire the cannons!', 'baymax_armored companion']
                    },
                    player2: {
                        character: ['basil_practiced detective']
                    }
                });
            });

            it('should have +1 lore and Resist +1 while she has no damage', function () {
                const { context } = contextRef;

                expect(context.nalaUndauntedLioness).toBeInZone('character');
                expect(context.nalaUndauntedLioness.damage).toBe(0);
                expect(context.nalaUndauntedLioness.getQuestValue()).toBe(3);
                expect(context.nalaUndauntedLioness.hasSomeKeyword('resist')).toBeTrue();
            });

            it('should lose the bonuses when she takes damage', function () {
                const { context } = contextRef;

                // Initially should have +1 lore and Resist +1
                expect(context.nalaUndauntedLioness.damage).toBe(0);
                expect(context.nalaUndauntedLioness.getQuestValue()).toBe(3);
                expect(context.nalaUndauntedLioness.hasSomeKeyword('resist')).toBeTrue();

                // Player1 uses Fire the Cannons! to deal damage to Nala
                context.player1.clickCard(context.fireTheCannons);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Fire the Cannons!',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Fire the Cannons!');

                // Target Nala
                expect(context.player1).toBeAbleToSelectExactly([context.nalaUndauntedLioness, context.basilPracticedDetective]);
                context.player1.clickCard(context.nalaUndauntedLioness);

                expect(context.nalaUndauntedLioness.damage).toBe(1);
                // After taking damage, should lose the bonuses
                expect(context.nalaUndauntedLioness.damage).toBeGreaterThan(0);
                expect(context.nalaUndauntedLioness.getQuestValue()).toBe(2);
                expect(context.nalaUndauntedLioness.hasSomeKeyword('resist')).toBeFalse();
            });

            it('should regain bonuses when damage is removed', function () {
                const { context } = contextRef;

                // Deal damage to Nala first
                context.player1.clickCard(context.fireTheCannons);
                context.player1.clickPrompt('Play Fire the Cannons!');
                context.player1.clickCard(context.nalaUndauntedLioness);

                expect(context.nalaUndauntedLioness.damage).toBe(1);
                // Verify bonuses are lost
                expect(context.nalaUndauntedLioness.damage).toBeGreaterThan(0);
                expect(context.nalaUndauntedLioness.getQuestValue()).toBe(2);
                expect(context.nalaUndauntedLioness.hasSomeKeyword('resist')).toBeFalse();

                // Play Baymax to heal Nala
                context.player1.clickCard(context.baymaxArmoredCompanion);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Baymax',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Baymax');
                expect(context.baymaxArmoredCompanion).toBeInZone('character');

                // Baymax's ability allows healing another character
                expect(context.player1).toBeAbleToSelectExactly([context.nalaUndauntedLioness, context.basilPracticedDetective]);
                context.player1.clickCard(context.nalaUndauntedLioness);
                context.player1.setDistributeHealingPromptState(new Map([
                    [context.nalaUndauntedLioness, 2],
                ]));

                // After healing, Nala should regain the bonuses
                expect(context.nalaUndauntedLioness.damage).toBe(0);
                expect(context.nalaUndauntedLioness.getQuestValue()).toBe(3);
                expect(context.nalaUndauntedLioness.hasSomeKeyword('resist')).toBeTrue();
            });
        });
    });
});
