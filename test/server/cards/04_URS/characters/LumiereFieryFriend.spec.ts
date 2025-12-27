describe('Lumiere Fiery Friend', function() {
    integration(function(contextRef) {
        describe('Lumiere Fiery Friend\'s ability, [FERVENT ADDRESS] Your other characters get +1<STRENGTH>', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['elsa_snow queen', 'doc_bold knight'],
                        hand: ['lumiere_fiery friend', 'tinker bell_fancy footwork']
                    },
                    player2: {
                        character: ['basil_practiced detective'],
                        hand: ['fire the cannons!']
                    }
                });
            });

            it('should give +1 strength to other characters when Lumiere is in play', function () {
                const { context } = contextRef;

                // Initially, other characters should have base strength
                expect(context.elsaSnowQueen.getStrength()).toBe(2);  // Base strength
                expect(context.docBoldKnight.getStrength()).toBe(1);  // Base strength

                // Play Lumiere Fiery Friend
                context.player1.clickCard(context.lumiereFieryFriend);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Lumiere',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Lumiere');
                expect(context.lumiereFieryFriend).toBeInZone('character');

                // After playing Lumiere, other characters should get +1 strength
                expect(context.elsaSnowQueen.getStrength()).toBe(3);  // Base 2 + 1 from Lumiere
                expect(context.docBoldKnight.getStrength()).toBe(2);  // Base 1 + 1 from Lumiere
                // Lumiere himself should not get the bonus (it says "other characters")
                expect(context.lumiereFieryFriend.getStrength()).toBe(2);  // Base strength only
            });

            it('should not give bonus to opponent\'s characters', function () {
                const { context } = contextRef;

                // Play Lumiere
                context.player1.clickCard(context.lumiereFieryFriend);
                context.player1.clickPrompt('Play Lumiere');

                // Opponent's character should not get the bonus
                expect(context.basilPracticedDetective.getStrength()).toBe(2);  // Base strength, no bonus
            });

            it('should apply bonus to characters played after Lumiere', function () {
                const { context } = contextRef;

                // Play Lumiere first
                context.player1.clickCard(context.lumiereFieryFriend);
                context.player1.clickPrompt('Play Lumiere');

                // Verify bonus is applied to existing characters
                expect(context.elsaSnowQueen.getStrength()).toBe(3);  // Base 2 + 1 from Lumiere
                expect(context.docBoldKnight.getStrength()).toBe(2);  // Base 1 + 1 from Lumiere

                // Play Tinker Bell
                context.player1.clickCard(context.tinkerBellFancyFootwork);
                context.player1.clickPrompt('Play Tinker Bell');

                // Verify bonus is applied to Tinker Bell
                expect(context.tinkerBellFancyFootwork.getStrength()).toBe(4);  // Base 3 + 1 from Lumiere
            });

            it('should remove bonus when Lumiere leaves play', function () {
                const { context } = contextRef;

                // Play Lumiere
                context.player1.clickCard(context.lumiereFieryFriend);
                context.player1.clickPrompt('Play Lumiere');

                // Verify bonus is applied
                expect(context.elsaSnowQueen.getStrength()).toBe(3);
                expect(context.docBoldKnight.getStrength()).toBe(2);

                // Pass action to allow opponent to act
                context.player1.passAction();

                // Opponent uses Fire the Cannons! to banish Lumiere
                context.player2.clickCard(context.fireTheCannons);
                context.player2.clickPrompt('Play Fire the Cannons!');
                context.player2.clickCard(context.lumiereFieryFriend);

                // After Lumiere is banished, bonus should be removed
                expect(context.lumiereFieryFriend).toBeInZone('discard');
                expect(context.elsaSnowQueen.getStrength()).toBe(2);  // Back to base strength
                expect(context.docBoldKnight.getStrength()).toBe(1);  // Back to base strength
            });
        });
    });
});
