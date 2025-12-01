describe('Zeus Missing His Spark', function() {
    integration(function(contextRef) {
        describe('Zeus Missing His Spark\'s ability, [I NEED MORE THUNDERBOLTS!] While there\'s a card under this character, he gets +2<STRENGTH> and +2<WILLPOWER>', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['zeus_missing his spark'],
                        hand: []
                    },
                    player2: {

                    }
                });
            });

            it('should have base stats when no card is under him', function () {
                const { context } = contextRef;

                expect(context.zeusMissingHisSpark).toBeInZone('character');
                expect(context.zeusMissingHisSpark.getStrength()).toBe(2);  // Base strength
                expect(context.zeusMissingHisSpark.getWillpower()).toBe(3);  // Base willpower
            });
        });

        describe('Zeus Missing His Spark\'s Boost ability', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['zeus_missing his spark'],
                        hand: [],
                        deck: ['elsa_snow queen', 'basil_practiced detective', 'doc_bold knight'],
                        inkwell: 5
                    },
                    player2: {

                    }
                });
            });

            it('should have +2 strength and +2 willpower when using Boost to put a card under him', function () {
                const { context } = contextRef;

                expect(context.zeusMissingHisSpark).toBeInZone('character');

                // Initially no card under Zeus
                expect(context.zeusMissingHisSpark.hasCardUnder()).toBeFalse();
                expect(context.zeusMissingHisSpark.getStrength()).toBe(2);  // Base strength
                expect(context.zeusMissingHisSpark.getWillpower()).toBe(3);  // Base willpower

                // Use Boost ability
                context.player1.clickCard(context.zeusMissingHisSpark);
                expect(context.player1).toHaveEnabledPromptButtons([
                    '[Boost] 2<INK_COST>',
                    'Cancel'
                ]);
                context.player1.clickPrompt('[Boost] 2<INK_COST>');

                // After using Boost, Zeus should have a card under him and gain the stat bonus
                expect(context.zeusMissingHisSpark.hasCardUnder()).toBeTrue();
                expect(context.zeusMissingHisSpark.getStrength()).toBe(4);  // Base 2 + 2 from ability
                expect(context.zeusMissingHisSpark.getWillpower()).toBe(5);  // Base 3 + 2 from ability
            });
        });
    });
});

