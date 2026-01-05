describe('Maui Half-Shark', function() {
    integration(function(contextRef) {
        describe('Maui\'s [WAYFINDING] ability - Whenever you play an action, gain 1 lore', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['maui_half-shark'],
                        hand: ['fire the cannons!', 'strength of a raging fire'],
                        inkwell: 10
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should gain 1 lore when playing an action card', function () {
                const { context } = contextRef;

                const initialLore = context.player1.lore;

                // Play an action card
                context.player1.clickCard(context.fireTheCannons);
                context.player1.clickPrompt('Play Fire the Cannons!');
                // Target Elsa (both Elsa and Maui are valid targets)
                context.player1.clickCard(context.elsaSnowQueen);

                // Player should have gained 1 lore from Maui's ability
                expect(context.player1.lore).toBe(initialLore + 1);

                // Play a song card
                context.player1.clickCard(context.strengthOfARagingFire);
                context.player1.clickPrompt('Play Strength of a Raging Fire');
                // Target Elsa (both Elsa and Maui are valid targets)
                context.player1.clickCard(context.elsaSnowQueen);

                // Player should have gained 1 lore from Maui's ability
                expect(context.player1.lore).toBe(initialLore + 2);
            });
        });

        describe('Maui\'s [WAYFINDING] ability should not trigger for non-action cards', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['elsa_snow queen'],
                        hand: ['maui_half-shark', 'basil_practiced detective'],
                        inkwell: 10
                    },
                    player2: {
                        character: []
                    }
                });
            });

            it('should not gain lore when playing a character card', function () {
                const { context } = contextRef;

                // Play Maui first
                context.player1.clickCard(context.mauiHalfshark);
                context.player1.clickPrompt('Play Maui');

                const initialLore = context.player1.lore;

                // Play another character card
                context.player1.clickCard(context.basilPracticedDetective);
                context.player1.clickPrompt('Play Basil');

                // Should not have gained lore from playing a character
                expect(context.player1.lore).toBe(initialLore);
            });
        });

        describe('Maui\'s [CHEEEEHOOOO!] ability - Whenever this character challenges another character, you may return an action card from your discard to your hand', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['maui_half-shark'],
                        discard: ['fire the cannons!', 'strength of a raging fire', 'basil_practiced detective']
                    },
                    player2: {
                        character: [{ card: 'elsa_snow queen', exerted: true }]
                    }
                });
            });

            it('should allow returning an action card from discard when challenging', function () {
                const { context } = contextRef;

                // Maui challenges Elsa
                context.player1.clickCard(context.mauiHalfshark);
                expect(context.player1).toHaveEnabledPromptButtons(['Challenge', 'Quest', 'Cancel']);
                context.player1.clickPrompt('Challenge');
                expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen]);
                context.player1.clickCard(context.elsaSnowQueen);

                // Maui's ability should trigger - select action to return
                expect(context.player1).toBeAbleToSelectExactly([context.fireTheCannons, context.strengthOfARagingFire]);
                context.player1.clickCard(context.fireTheCannons);
                context.player1.clickPrompt('Done');

                // Fire the Cannons! should be back in hand
                expect(context.fireTheCannons).toBeInZone('hand');
                expect(context.strengthOfARagingFire).toBeInZone('discard');
            });

            it('should allow declining to return an action card', function () {
                const { context } = contextRef;

                // Maui challenges Elsa
                context.player1.clickCard(context.mauiHalfshark);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.elsaSnowQueen);

                // Decline to return an action
                expect(context.player1).toBeAbleToSelectExactly([context.fireTheCannons, context.strengthOfARagingFire]);
                context.player1.clickPrompt('Choose nothing');

                // Both actions should remain in discard
                expect(context.fireTheCannons).toBeInZone('discard');
                expect(context.strengthOfARagingFire).toBeInZone('discard');
            });
        });

        describe('Maui\'s [CHEEEEHOOOO!] ability when no action cards in discard', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['maui_half-shark'],
                        discard: ['basil_practiced detective', 'doc_bold knight']
                    },
                    player2: {
                        character: [{ card: 'elsa_snow queen', exerted: true }]
                    }
                });
            });

            it('should not prompt to return a card when no action cards in discard', function () {
                const { context } = contextRef;

                // Maui challenges Elsa
                context.player1.clickCard(context.mauiHalfshark);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.elsaSnowQueen);

                // No prompt should appear since there are no action cards in discard
                // The challenge should resolve normally - Maui survives (7 strength vs 3 willpower, 5 willpower vs 4 strength)
                expect(context.mauiHalfshark).toBeInZone('character');
                expect(context.elsaSnowQueen).toBeInZone('discard');
            });
        });

        describe('Maui\'s [CHEEEEHOOOO!] ability should only trigger on challenges, not quests', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['maui_half-shark'],
                        discard: ['fire the cannons!']
                    },
                    player2: {
                        character: []
                    }
                });
            });

            it('should not trigger the ability when questing', function () {
                const { context } = contextRef;

                const initialLore = context.player1.lore;

                // Maui quests
                context.player1.clickCard(context.mauiHalfshark);
                expect(context.player1).toHaveEnabledPromptButtons(['Quest', 'Cancel']);
                context.player1.clickPrompt('Quest');

                // Should not have prompted to return action card
                expect(context.fireTheCannons).toBeInZone('discard');

                // Lore should increase by Maui's lore value (1)
                expect(context.player1.lore).toBe(initialLore + 1);
            });
        });

        describe('Both abilities working together', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['maui_half-shark'],
                        hand: ['fire the cannons!'],
                        discard: ['fan the flames'],
                        inkwell: 10
                    },
                    player2: {
                        character: [{ card: 'elsa_snow queen', exerted: true }]
                    }
                });
            });

            it('should gain lore from playing action and return action when challenging', function () {
                const { context } = contextRef;

                const initialLore = context.player1.lore;

                // Play action card (should trigger WAYFINDING)
                context.player1.clickCard(context.fireTheCannons);
                context.player1.clickPrompt('Play Fire the Cannons!');
                // Target Elsa with Fire the Cannons
                context.player1.clickCard(context.elsaSnowQueen);
                expect(context.player1.lore).toBe(initialLore + 1);

                // Challenge with Maui (should trigger CHEEEEHOOOO!)
                context.player1.clickCard(context.mauiHalfshark);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.elsaSnowQueen);

                // Should be able to return the action we just played or the other one
                expect(context.player1).toBeAbleToSelectExactly([context.fireTheCannons, context.fanTheFlames]);
                context.player1.clickCard(context.fireTheCannons);
                context.player1.clickPrompt('Done');

                // Fire the Cannons! should be back in hand
                expect(context.fireTheCannons).toBeInZone('hand');
            });
        });
    });
});

