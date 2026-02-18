
describe('Pluto Guard Dog', function() {
    integration(function(contextRef) {
        describe('Pluto Guard Dog\'s ability, [GOOD BOY] While this character has no damage, he gets +4<STRENGTH>', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['elsa_snow queen', 'pluto_guard dog'],
                        hand: ['fire the cannons!', 'baymax_armored companion']
                    },
                    player2: {

                    }
                });
            });

            it('should have +4 strength while he has no damage', function () {
                const { context } = contextRef;

                expect(context.plutoGuardDog).toBeInZone('character');
                expect(context.plutoGuardDog.damage).toBe(0);
                expect(context.plutoGuardDog.getStrength()).toBe(5);  // Base 1 + 4 from ability
            });

            it('should lose the +4 strength bonus when he takes damage, then regain it when healed', function () {
                const { context } = contextRef;

                // Initially should have +4 strength
                expect(context.plutoGuardDog.damage).toBe(0);
                expect(context.plutoGuardDog.getStrength()).toBe(5);

                // Player1 uses Fire the Cannons! to deal damage to Pluto
                context.player1.clickCard(context.fireTheCannons);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Fire the Cannons!',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Fire the Cannons!');

                // Target Pluto Guard Dog
                expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen, context.plutoGuardDog]);
                context.player1.clickCard(context.plutoGuardDog);

                // After taking damage, should lose the bonus
                expect(context.plutoGuardDog.damage).toBeGreaterThan(0);
                expect(context.plutoGuardDog.getStrength()).toBe(1);  // Base strength only

                // Play Baymax to heal Pluto
                context.player1.clickCard(context.baymaxArmoredCompanion);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Baymax',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Baymax');
                expect(context.baymaxArmoredCompanion).toBeInZone('character');

                // Baymax's ability allows healing another character
                expect(context.player1).toBeAbleToSelectExactly([context.plutoGuardDog, context.elsaSnowQueen]);
                context.player1.clickCard(context.plutoGuardDog);
                context.player1.setDistributeHealingPromptState(new Map([
                    [context.plutoGuardDog, 2],
                ]));

                // After healing, Pluto should regain the +4 strength bonus
                expect(context.plutoGuardDog.damage).toBe(0);
                expect(context.plutoGuardDog.getStrength()).toBe(5);  // Bonus returns when no damage
            });
        });
    });
});

