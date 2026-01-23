describe('Flynn Rider Spectral Scoundrel', function() {
    integration(function(contextRef) {
        describe('Flynn Rider Spectral Scoundrel\'s ability, [I\'LL TAKE THAT] While there\'s a card under this character, he gets +2<STRENGTH> and +1<WILLPOWER>', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['flynn rider_spectral scoundrel']
                    }
                });
            });

            it('should have base stats when no card is under him', function () {
                const { context } = contextRef;

                expect(context.flynnRiderSpectralScoundrel).toBeInZone('character');
                expect(context.flynnRiderSpectralScoundrel.getStrength()).toBe(1);  // Base strength
                expect(context.flynnRiderSpectralScoundrel.getWillpower()).toBe(2);  // Base willpower
            });
        });

        describe('Flynn Rider Spectral Scoundrel\'s Boost ability', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['flynn rider_spectral scoundrel'],
                        deck: ['elsa_snow queen', 'basil_practiced detective', 'doc_bold knight'],
                        inkwell: 2
                    }
                });
            });

            it('should have +2 strength and +1 willpower when using Boost to put a card under him', function () {
                const { context } = contextRef;

                expect(context.flynnRiderSpectralScoundrel).toBeInZone('character');

                // Initially no card under Flynn
                expect(context.flynnRiderSpectralScoundrel.hasCardUnder()).toBeFalse();
                expect(context.flynnRiderSpectralScoundrel.getStrength()).toBe(1);  // Base strength
                expect(context.flynnRiderSpectralScoundrel.getWillpower()).toBe(2);  // Base willpower

                // Use Boost ability
                context.player1.clickCard(context.flynnRiderSpectralScoundrel);
                expect(context.player1).toHaveEnabledPromptButtons([
                    '[Boost] 2<INK_COST>',
                    'Cancel'
                ]);
                context.player1.clickPrompt('[Boost] 2<INK_COST>');

                // After using Boost, Flynn should have a card under him and gain the stat bonus
                expect(context.flynnRiderSpectralScoundrel.hasCardUnder()).toBeTrue();
                expect(context.flynnRiderSpectralScoundrel.getStrength()).toBe(3);  // Base 1 + 2 from ability
                expect(context.flynnRiderSpectralScoundrel.getWillpower()).toBe(2);  // Base 2 + 1 from ability
                expect(context.flynnRiderSpectralScoundrel.getQuestValue()).toBe(2);  // Base 1 + 1 from ability
            });
        });
    });
});
