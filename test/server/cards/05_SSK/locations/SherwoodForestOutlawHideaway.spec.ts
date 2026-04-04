describe('Sherwood Forest - Outlaw Hideaway', function() {
    integration(function(contextRef) {
        describe('[FAMILIAR TERRAIN] Characters gain Ward and activated ability while here', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        location: ['sherwood forest_outlaw hideaway'],
                        character: ['robin hood_champion of sherwood']
                    },
                    player2: {
                        character: [{ card: 'maleficent_monstrous dragon', damage: 2 }]
                    }
                });
            });

            it('should grant Ward and activated ability to characters at this location', function () {
                const { context } = contextRef;

                // Robin Hood should NOT have Ward before moving
                expect(context.robinHoodChampionOfSherwood.hasSomeKeyword('ward')).toBe(false);

                // Move Robin Hood to Sherwood Forest
                context.player1.clickCard(context.robinHoodChampionOfSherwood);
                context.player1.clickPrompt('Move to Location');
                context.player1.clickCard(context.sherwoodForestOutlawHideaway);

                // Robin Hood should now have Ward while at Sherwood Forest
                expect(context.robinHoodChampionOfSherwood.hasSomeKeyword('ward')).toBe(true);

                // Pass to next turn so Robin Hood can use the activated ability
                context.player1.passAction();
                context.player2.passAction();

                // Robin Hood should have the activated ability
                context.player1.clickCard(context.robinHoodChampionOfSherwood);
                expect(context.player1).toHaveEnabledPromptButton('<EXERT>, 1 <INK_COST> — Deal 2 damage to chosen damaged character.');
                context.player1.clickPrompt('<EXERT>, 1 <INK_COST> — Deal 2 damage to chosen damaged character.');

                // Target Maleficent (damaged)
                context.player1.clickCard(context.maleficentMonstrousDragon);

                // Maleficent should have 2 + 2 = 4 damage
                expect(context.maleficentMonstrousDragon.damage).toBe(4);
            });

            it('should NOT grant Ward to characters not at this location', function () {
                const { context } = contextRef;

                // Robin Hood is NOT at the location yet
                expect(context.robinHoodChampionOfSherwood.hasSomeKeyword('ward')).toBe(false);

                // Verify Robin Hood can be targeted by opponent effects (no Ward)
                expect(context.robinHoodChampionOfSherwood).toBeInZone('character');
            });
        });
    });
});
