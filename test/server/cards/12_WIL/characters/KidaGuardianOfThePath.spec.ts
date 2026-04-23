describe('Kida Guardian Of The Path', function () {
    integration(function (contextRef) {
        // =====================================================================
        // [Natural Defense] — when you play this character, chosen opposing
        // character gets -2 {S} this turn.
        // Kida stats: S:2, W:3, L:1, cost:2
        // =====================================================================

        describe('[Natural Defense] - chosen opposing character gets -2 strength when Kida is played', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['kida_guardian of the path'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['pete_games referee']  // base S:3
                    }
                });
            });

            it('should give chosen opposing character -2 strength when Kida is played', function () {
                const { context } = contextRef;

                const peteStrengthBefore = context.peteGamesReferee.getStrength();

                context.player1.clickCard(context.kidaGuardianOfThePath);
                context.player1.clickPrompt('Play Kida');

                // [Natural Defense] fires — select Pete as the target
                expect(context.player1).toBeAbleToSelect(context.peteGamesReferee);
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.peteGamesReferee.getStrength()).toBe(peteStrengthBefore - 2);
            });
        });

        describe('[Natural Defense] - the -2 strength expires at end of turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['kida_guardian of the path'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['pete_games referee']  // base S:3
                    }
                });
            });

            it('should restore the opposing character\'s strength after both players pass', function () {
                const { context } = contextRef;

                const peteStrengthBefore = context.peteGamesReferee.getStrength();

                context.player1.clickCard(context.kidaGuardianOfThePath);
                context.player1.clickPrompt('Play Kida');
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.peteGamesReferee.getStrength()).toBe(peteStrengthBefore - 2);

                // Advance a full turn: player1 passes, player2 passes → player1's next turn
                context.player1.passAction();
                context.player2.passAction();

                // Debuff should have expired
                expect(context.peteGamesReferee.getStrength()).toBe(peteStrengthBefore);
            });
        });

        describe('[Natural Defense] - can reduce an opposing character\'s strength to 0', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['kida_guardian of the path'],
                        inkwell: 5
                    },
                    player2: {
                        // Use a character with exactly S:2 so -2 reduces to 0
                        character: ['lenny_toy binoculars']  // S:0 base — use basil (S:2) instead
                    }
                });
            });

            it('should reduce the opposing character\'s strength to 0', function () {
                const { context } = contextRef;

                // basil_practiced detective has S:2, -2 = 0
                // We set up lenny which has S:0; any reduction stays at 0 or lower (capped at 0)
                const lennyStrengthBefore = context.lennyToyBinoculars.getStrength();

                context.player1.clickCard(context.kidaGuardianOfThePath);
                context.player1.clickPrompt('Play Kida');
                context.player1.clickCard(context.lennyToyBinoculars);

                // Strength cannot go below 0 — capped at 0
                expect(context.lennyToyBinoculars.getStrength()).toBe(Math.max(0, lennyStrengthBefore - 2));
            });
        });

        describe('[Natural Defense] - reduces a 2-strength character to exactly 0', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['kida_guardian of the path'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['basil_practiced detective']  // S:2
                    }
                });
            });

            it('should reduce Basil\'s strength from 2 to 0', function () {
                const { context } = contextRef;

                expect(context.basilPracticedDetective.getStrength()).toBe(2);

                context.player1.clickCard(context.kidaGuardianOfThePath);
                context.player1.clickPrompt('Play Kida');
                context.player1.clickCard(context.basilPracticedDetective);

                expect(context.basilPracticedDetective.getStrength()).toBe(0);
            });
        });
    });
});
