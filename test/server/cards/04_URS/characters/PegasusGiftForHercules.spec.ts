describe('Pegasus Gift for Hercules', function() {
    integration(function(contextRef) {
        describe('Pegasus Gift for Hercules\'s Evasive keyword', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['pegasus_gift for hercules']
                    },
                    player2: {
                        character: [{ card: 'ariel_adventurous collector', exerted: true }]
                    }
                });
            });

            it('should have the Evasive keyword', function () {
                const { context } = contextRef;

                expect(context.pegasusGiftForHercules).toBeInZone('character');
                expect(context.pegasusGiftForHercules.hasSomeKeyword('evasive')).toBeTrue();
            });

            it('should be able to challenge Evasive characters', function () {
                const { context } = contextRef;

                // Player1 uses Pegasus to challenge Ariel (who also has Evasive)
                context.player1.clickCard(context.pegasusGiftForHercules);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Challenge',
                    'Quest',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Challenge');

                // Ariel should be targetable (Pegasus has Evasive, so can challenge other Evasive characters)
                expect(context.player1).toBeAbleToSelectExactly([context.arielAdventurousCollector]);
                context.player1.clickCard(context.arielAdventurousCollector);

                // Pegasus should be defeated (1 willpower vs 2 strength)
                expect(context.pegasusGiftForHercules).toBeInZone('discard');
                // Ariel should survive (3 willpower vs 1 strength = takes 1 damage)
                expect(context.arielAdventurousCollector).toBeInZone('character');
                expect(context.arielAdventurousCollector.damage).toBe(1);
            });
        });
    });
});
