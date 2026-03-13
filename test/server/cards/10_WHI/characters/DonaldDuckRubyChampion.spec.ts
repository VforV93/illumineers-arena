describe('Donald Duck Ruby Champion', function() {
    integration(function(contextRef) {
        describe('Donald Duck Ruby Champion\'s ability [HIGH ENERGY] Your other Ruby characters get +1 strength.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'donald duck_ruby champion',
                            'scar_vicious cheater',  // Ruby character (base strength 6)
                            'elsa_snow queen'          // Amethyst character (not Ruby)
                        ],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should give +1 strength to other Ruby characters but not non-Ruby characters', function () {
                const { context } = contextRef;

                // Scar is Ruby (base 6) and should get +1 strength = 7
                expect(context.scarViciousCheater.getStrength()).toBe(7);
                // Elsa is Amethyst (base 2) and should be unaffected
                expect(context.elsaSnowQueen.getStrength()).toBe(2);
            });

            it('should not apply the +1 to Donald himself', function () {
                const { context } = contextRef;

                // Donald (base strength 4) should not get the bonus (not "other")
                expect(context.donaldDuckRubyChampion.getStrength()).toBe(4);
            });
        });

        describe('Donald Duck Ruby Champion\'s ability [POWERFUL REWARD] Other Ruby characters with 7 or more strength get +1 lore.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'donald duck_ruby champion',
                            'scar_vicious cheater'  // Ruby, base strength 6; with HIGH ENERGY = 7
                        ],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should give +1 lore to Ruby characters with 7 or more strength', function () {
                const { context } = contextRef;

                // With Donald in play, Scar gets +1 strength (to 7) from HIGH ENERGY
                expect(context.scarViciousCheater.getStrength()).toBe(7);

                // Scar now has 7+ strength and is Ruby, so POWERFUL REWARD gives +1 lore
                // Scar base lore is 2; +1 = 3
                expect(context.scarViciousCheater.getQuestValue()).toBe(3);
            });
        });
    });
});
