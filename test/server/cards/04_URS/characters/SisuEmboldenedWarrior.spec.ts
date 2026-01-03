describe('Sisu Emboldened Warrior', function() {
    integration(function(contextRef) {
        describe('Sisu Emboldened Warrior\'s ability [SURGE OF POWER]', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['sisu_emboldened warrior']
                    },
                    player2: {
                        hand: ['doc_bold knight', 'elsa_snow queen', 'ariel_adventurous collector']
                    }
                });
            });

            it('should be in character zone', function () {
                const { context } = contextRef;

                expect(context.sisuEmboldenedWarrior).toBeInZone('character');
            });

            it('should get +1 strength for each card in opponent\'s hand', function () {
                const { context } = contextRef;

                // Opponent has 3 cards in hand
                expect(context.player2.hand.length).toBe(3);

                // Sisu's base strength is 1, should be 1 + 3 = 4
                expect(context.sisuEmboldenedWarrior.getStrength()).toBe(4);
            });
        });

        describe('Sisu Emboldened Warrior\'s ability [SURGE OF POWER] with no cards in opponent\'s hand', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['sisu_emboldened warrior']
                    },
                    player2: {
                        hand: []
                    }
                });
            });

            it('should have base strength when opponent has no cards in hand', function () {
                const { context } = contextRef;

                expect(context.player2.hand.length).toBe(0);

                // Sisu's base strength is 1, should remain 1
                expect(context.sisuEmboldenedWarrior.getStrength()).toBe(1);
            });
        });

        describe('Sisu Emboldened Warrior\'s ability [SURGE OF POWER] when opponent draws a card', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['sisu_emboldened warrior']
                    },
                    player2: {
                        hand: ['doc_bold knight'],
                        deck: ['elsa_snow queen', 'ariel_adventurous collector'],
                        inkwell: 2
                    }
                });
            });

            it('should increase strength when opponent draws a card', function () {
                const { context } = contextRef;

                // Initially opponent has 1 card in hand
                expect(context.player2.hand.length).toBe(1);
                expect(context.sisuEmboldenedWarrior.getStrength()).toBe(2); // 1 base + 1

                // Player 1 passes to next turn so player 2 draws
                context.player1.passAction();
                context.player2.passAction();

                // Player 2 draws at start of their turn
                // Now opponent has 2 cards in hand
                expect(context.player2.hand.length).toBe(2);
                expect(context.sisuEmboldenedWarrior.getStrength()).toBe(3); // 1 base + 2
            });
        });

        describe('Sisu Emboldened Warrior\'s ability [SURGE OF POWER] in combat', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'sisu_emboldened warrior', exerted: false }]
                    },
                    player2: {
                        character: [{ card: 'maleficent_monstrous dragon', exerted: true }],
                        hand: ['doc_bold knight', 'elsa_snow queen', 'ariel_adventurous collector']
                    }
                });
            });

            it('should use boosted strength in challenge', function () {
                const { context } = contextRef;

                // Opponent has 3 cards in hand, so Sisu has 4 strength (1 base + 3)
                expect(context.player2.hand.length).toBe(3);
                expect(context.sisuEmboldenedWarrior.getStrength()).toBe(4);

                // Maleficent has 5 willpower
                expect(context.maleficentMonstrousDragon.getWillpower()).toBe(5);

                // Challenge Maleficent with Sisu
                context.player1.clickCard(context.sisuEmboldenedWarrior);
                expect(context.player1).toHaveEnabledPromptButtons(['Challenge', 'Quest']);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.maleficentMonstrousDragon);

                // Sisu has 4 strength, Maleficent has 5 willpower, so Maleficent survives with 1 willpower
                // Sisu has 4 willpower, Maleficent has 5 strength, so Sisu is banished
                expect(context.sisuEmboldenedWarrior).toBeInZone('discard');
                expect(context.maleficentMonstrousDragon).toBeInZone('character');
                expect(context.maleficentMonstrousDragon.damage).toBe(4);
            });
        });
    });
});

