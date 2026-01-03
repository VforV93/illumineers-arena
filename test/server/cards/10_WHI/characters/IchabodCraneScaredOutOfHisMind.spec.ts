describe('Ichabod Crane Scared Out of His Mind', function() {
    integration(function(contextRef) {
        describe('Ichabod Crane Scared Out of His Mind\'s ability, when this character is banished, you may put this card into your inkwell facedown and exerted', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['ichabod crane_scared out of his mind'],
                        hand: ['fire the cannons!']
                    },
                    player2: {
                        character: [{ card: 'elsa_snow queen', exerted: true }, 'pete_games referee'],
                        hand: ['strength of a raging fire']
                    }
                });
            });

            it('should be inkable if banished in a challenge and he is the challenger', function () {
                const { context } = contextRef;

                const initialInkwellCount = context.player1.inkwell.length;

                // Ichabod challenges and gets banished
                context.player1.clickCard(context.ichabodCraneScaredOutOfHisMind);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Challenge',
                    'Quest',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Challenge');
                expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen]);
                context.player1.clickCard(context.elsaSnowQueen);

                // Ability should trigger
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Trigger',
                    'Pass'
                ]);
                context.player1.clickPrompt('Trigger');

                // Check inkwell increased by 1
                expect(context.player1.inkwell.length).toBe(initialInkwellCount + 1);
            });

            it('should be inkable if banished in a challenge and he is the target', function () {
                const { context } = contextRef;

                const initialInkwellCount = context.player1.inkwell.length;

                // Quest with Ichabod Crane
                context.player1.clickCard(context.ichabodCraneScaredOutOfHisMind);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Quest',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Quest');

                // Pass the turn
                context.player1.passAction();

                // Player2 uses Elsa Snow Queen to challenge Ichabod
                context.player2.clickCard(context.elsaSnowQueen);
                expect(context.player2).toHaveEnabledPromptButtons([
                    'Challenge',
                    'Quest',
                    'Cancel'
                ]);
                context.player2.clickPrompt('Challenge');
                expect(context.player2).toBeAbleToSelectExactly([context.ichabodCraneScaredOutOfHisMind]);
                context.player2.clickCard(context.ichabodCraneScaredOutOfHisMind);

                // Ability should trigger for player1
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Trigger',
                    'Pass'
                ]);
                context.player1.clickPrompt('Trigger');

                // Check inkwell increased by 1
                expect(context.player1.inkwell.length).toBe(initialInkwellCount + 1);
            });

            it('should be inkable if banished by its owner by using an action card', function () {
                const { context } = contextRef;

                const initialInkwellCount = context.player1.inkwell.length;

                // Player1 plays Fire the Cannons!
                context.player1.clickCard(context.fireTheCannons);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Fire the Cannons!',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Fire the Cannons!');

                // Target Ichabod
                expect(context.player1).toBeAbleToSelectAllOf([context.ichabodCraneScaredOutOfHisMind]);
                context.player1.clickCard(context.ichabodCraneScaredOutOfHisMind);

                // Ability should trigger
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Trigger',
                    'Pass'
                ]);
                context.player1.clickPrompt('Trigger');

                // Check inkwell increased by 1
                expect(context.player1.inkwell.length).toBe(initialInkwellCount + 1);
            });

            it('should be inkable if banished by the opponent using an action card', function () {
                const { context } = contextRef;

                const initialInkwellCount = context.player1.inkwell.length;

                // Pass the turn
                context.player1.passAction();

                // Player2 plays Strength of a Raging Fire
                context.player2.clickCard(context.strengthOfARagingFire);
                expect(context.player2).toHaveEnabledPromptButtons([
                    'Play Strength of a Raging Fire',
                    'Cancel'
                ]);
                context.player2.clickPrompt('Play Strength of a Raging Fire');

                // Target Ichabod
                expect(context.player2).toBeAbleToSelectAllOf([context.ichabodCraneScaredOutOfHisMind]);
                context.player2.clickCard(context.ichabodCraneScaredOutOfHisMind);

                // Ability should trigger for player1 (owner of Ichabod)
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Trigger',
                    'Pass'
                ]);
                context.player1.clickPrompt('Trigger');

                // Check inkwell increased by 1
                expect(context.player1.inkwell.length).toBe(initialInkwellCount + 1);
            });
        });
    });
});
