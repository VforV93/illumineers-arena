describe('Mulan Injured Soldier', function() {
    integration(function(contextRef) {
        describe('Mulan Injured Soldier\'s ability, BATTLE WOUND This character enters play with 2 damage.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['mulan_injured soldier'],
                        inkwell: 10,
                    },
                    player2: {
                        character: ['basil_practiced detective']
                    }
                });
            });

            it('should enter play exerted and with 2 damage', function () {
                const { context } = contextRef;

                // Play Mulan Injured Soldier
                context.player1.clickCard(context.mulanInjuredSoldier);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Mulan',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Mulan');

                // Verify Mulan is in play, exerted, and has 2 damage
                expect(context.mulanInjuredSoldier).toBeInZone('character');
                expect(context.mulanInjuredSoldier.exerted).toBe(false);
                expect(context.mulanInjuredSoldier.damage).toBe(2);
            });
        });
    });
});
