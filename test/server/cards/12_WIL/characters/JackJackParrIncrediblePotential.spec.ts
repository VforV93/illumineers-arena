describe('Jack-Jack Parr Incredible Potential', function () {
    integration(function (contextRef) {
        describe('[Weird Things Are Happening] - top card is a character', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['jack-jack parr_incredible potential'],
                        // Pete is a character — top of deck
                        deck: ['pete_games referee', 'elsa_snow queen'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should get +2 strength this turn when top card is a character', function () {
                const { context } = contextRef;

                const baseStrength = context.jackjackParrIncrediblePotential.getStrength();

                // Advance to next turn start
                context.player1.passAction();
                context.player2.passAction();

                // [Weird Things Are Happening] fires
                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Trigger');

                // Pete (character) discarded from top of deck → +2 S
                expect(context.jackjackParrIncrediblePotential.getStrength()).toBe(baseStrength + 2);
                expect(context.peteGamesReferee).toBeInZone('discard');
            });
        });

        describe('[Weird Things Are Happening] - top card is an action', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['jack-jack parr_incredible potential'],
                        deck: ['hero work', 'elsa_snow queen'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should get +2 lore this turn when top card is an action', function () {
                const { context } = contextRef;

                const baseLore = context.jackjackParrIncrediblePotential.getQuestValue();

                context.player1.passAction();
                context.player2.passAction();

                context.player1.clickPrompt('Trigger');

                expect(context.jackjackParrIncrediblePotential.getQuestValue()).toBe(baseLore + 2);
                expect(context.heroWork).toBeInZone('discard');
            });
        });

        describe('[Weird Things Are Happening] - top card is a location', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['jack-jack parr_incredible potential'],
                        deck: ['pizza planet_spaceport', 'elsa_snow queen'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should banish chosen character when top card is a location', function () {
                const { context } = contextRef;

                context.player1.passAction();
                context.player2.passAction();

                context.player1.clickPrompt('Trigger');

                // Select Pete to banish
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.peteGamesReferee).toBeInZone('discard');
                expect(context.pizzaPlanetSpaceport).toBeInZone('discard');
            });
        });

        describe('[Weird Things Are Happening] - pass the ability', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['jack-jack parr_incredible potential'],
                        deck: ['pete_games referee'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should not discard when the ability is passed', function () {
                const { context } = contextRef;

                const baseLore = context.jackjackParrIncrediblePotential.getQuestValue();
                const baseStrength = context.jackjackParrIncrediblePotential.getStrength();

                context.player1.passAction();
                context.player2.passAction();

                context.player1.clickPrompt('Pass');

                expect(context.jackjackParrIncrediblePotential.getStrength()).toBe(baseStrength);
                expect(context.jackjackParrIncrediblePotential.getQuestValue()).toBe(baseLore);
                // Pete was drawn during the draw step (ability was passed, not discarded)
                expect(context.peteGamesReferee).toBeInZone('hand');
            });
        });
    });
});
