describe('Tramp Enterprising Dog', function() {
    integration(function(contextRef) {
        describe('Tramp Enterprising Dog\'s ability [HEY, PIDGE], If you have a character named Lady in play, you pay 1 <LORE> less to play this character', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['lady_decisive dog'],
                        hand: ['tramp_enterprising dog'],
                        inkwell: ['elsa_snow queen']
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should cost 1 less lore when Lady is in play', function () {
                const { context } = contextRef;

                // Tramp normally costs 2, but should cost 1 with Lady in play
                // With only 1 ink in the inkwell, Tramp should be playable (due to discount)
                context.player1.clickCard(context.trampEnterprisingDog);
                expect(context.player1).toHaveExactPromptButtons([
                    'Play Tramp',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Tramp');

                // Both Lady's and Tramp's abilities trigger - need to choose which to resolve first
                context.player1.clickPrompt('[NO TIME FOR WISECRACKS] When you play this character, chosen character of yours gets +1 <STRENGTH> this turn for each other character you have in play.');

                // Should prompt to select a target for the when-played ability
                expect(context.player1).toHavePrompt('[NO TIME FOR WISECRACKS] When you play this character, chosen character of yours gets +1 <STRENGTH> this turn for each other character you have in play.');
                context.player1.clickCard(context.ladyDecisiveDog);

                // Tramp should be successfully played
                expect(context.trampEnterprisingDog).toBeInZone('character');
                // Should have paid 1 ink (reduced cost due to Lady)
                expect(context.player1.exertedInkCount).toBe(1);
            });
        });

        describe('Tramp Enterprising Dog without Lady in play', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['basil_practiced detective'],
                        hand: ['tramp_enterprising dog'],
                        inkwell: ['elsa_snow queen', 'doc_bold knight']
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should cost full price when Lady is not in play', function () {
                const { context } = contextRef;

                // Tramp should cost full 2 lore without Lady
                // With 2 ink in the inkwell, Tramp should be playable
                context.player1.clickCard(context.trampEnterprisingDog);
                expect(context.player1).toHaveExactPromptButtons([
                    'Play Tramp',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Tramp');

                // Should prompt to select a target for the when-played ability
                expect(context.player1).toHavePrompt('[NO TIME FOR WISECRACKS] When you play this character, chosen character of yours gets +1 <STRENGTH> this turn for each other character you have in play.');
                context.player1.clickCard(context.basilPracticedDetective);

                // Tramp should be successfully played
                expect(context.trampEnterprisingDog).toBeInZone('character');
                // Should have paid 2 ink (full cost without Lady)
                expect(context.player1.exertedInkCount).toBe(2);
            });
        });

        describe('Tramp Enterprising Dog cost verification without sufficient ink', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['basil_practiced detective'],
                        hand: ['tramp_enterprising dog'],
                        inkwell: ['elsa_snow queen']
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should not be playable with only 1 ink when Lady is not in play', function () {
                const { context } = contextRef;

                // Tramp costs 2 lore without Lady
                // With only 1 ink in the inkwell, Tramp should NOT be playable
                context.player1.clickCard(context.trampEnterprisingDog);
                expect(context.player1).toHaveExactPromptButtons([
                    'Ink',
                    'Cancel'
                ]);
                // 'Play Tramp' should NOT be available

                // Tramp should still be in hand
                expect(context.trampEnterprisingDog).toBeInZone('hand');
                // No ink should have been exerted (card wasn't played)
                expect(context.player1.exertedInkCount).toBe(0);
            });
        });

        describe('Tramp Enterprising Dog\'s ability [NO TIME FOR WISECRACKS], When you play this character, chosen character of yours gets +1 <STRENGTH> this turn for each other character you have in play', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['lady_decisive dog', 'basil_practiced detective'],
                        hand: ['tramp_enterprising dog'],
                        inkwell: ['elsa_snow queen', 'doc_bold knight']
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should give chosen character +1 strength for each other character in play', function () {
                const { context } = contextRef;

                const initialStrength = context.ladyDecisiveDog.getStrength();
                // Player has 2 characters in play, so when Tramp is played, there will be 3 total
                // Tramp gives +1 strength for each OTHER character, so 3 - 1 = 2 strength bonus

                context.player1.clickCard(context.trampEnterprisingDog);
                context.player1.clickPrompt('Play Tramp');

                // Both Lady's and Tramp's abilities trigger - choose Tramp's ability
                context.player1.clickPrompt('[NO TIME FOR WISECRACKS] When you play this character, chosen character of yours gets +1 <STRENGTH> this turn for each other character you have in play.');

                // Should prompt to select a target
                expect(context.player1).toHavePrompt('[NO TIME FOR WISECRACKS] When you play this character, chosen character of yours gets +1 <STRENGTH> this turn for each other character you have in play.');
                context.player1.clickCard(context.ladyDecisiveDog);

                // Lady should have +2 strength from Tramp's ability (2 other characters: Basil and Tramp)
                // Plus +1 from her own "Pack of Her Own" ability = +3 total
                expect(context.ladyDecisiveDog.getStrength()).toBe(initialStrength + 3);
            });

            it('should calculate strength bonus based on number of other characters', function () {
                const { context } = contextRef;

                const initialStrength = context.basilPracticedDetective.getStrength();

                context.player1.clickCard(context.trampEnterprisingDog);
                context.player1.clickPrompt('Play Tramp');

                // Both Lady's and Tramp's abilities trigger - choose Tramp's ability
                context.player1.clickPrompt('[NO TIME FOR WISECRACKS] When you play this character, chosen character of yours gets +1 <STRENGTH> this turn for each other character you have in play.');

                // Target Basil instead
                expect(context.player1).toHavePrompt('[NO TIME FOR WISECRACKS] When you play this character, chosen character of yours gets +1 <STRENGTH> this turn for each other character you have in play.');
                context.player1.clickCard(context.basilPracticedDetective);

                // Basil should have +2 strength (2 other characters: Lady and Tramp)
                expect(context.basilPracticedDetective.getStrength()).toBe(initialStrength + 2);
            });

            it('should not allow targeting Tramp himself', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.trampEnterprisingDog);
                context.player1.clickPrompt('Play Tramp');

                // Both Lady's and Tramp's abilities trigger - choose Tramp's ability
                context.player1.clickPrompt('[NO TIME FOR WISECRACKS] When you play this character, chosen character of yours gets +1 <STRENGTH> this turn for each other character you have in play.');

                // Should prompt to select a target
                expect(context.player1).toHavePrompt('[NO TIME FOR WISECRACKS] When you play this character, chosen character of yours gets +1 <STRENGTH> this turn for each other character you have in play.');

                // Should not be able to select Tramp
                expect(context.player1).not.toHaveEnabledPromptButton(context.trampEnterprisingDog.name);
            });

            it('should reset the strength bonus at the end of the turn', function () {
                const { context } = contextRef;

                const initialStrength = context.ladyDecisiveDog.getStrength();

                context.player1.clickCard(context.trampEnterprisingDog);
                context.player1.clickPrompt('Play Tramp');

                // Both Lady's and Tramp's abilities trigger - choose Tramp's ability
                context.player1.clickPrompt('[NO TIME FOR WISECRACKS] When you play this character, chosen character of yours gets +1 <STRENGTH> this turn for each other character you have in play.');

                expect(context.player1).toHavePrompt('[NO TIME FOR WISECRACKS] When you play this character, chosen character of yours gets +1 <STRENGTH> this turn for each other character you have in play.');
                context.player1.clickCard(context.ladyDecisiveDog);

                // Lady should have +2 strength from Tramp's ability, +1 from her own ability = +3 total
                expect(context.ladyDecisiveDog.getStrength()).toBe(initialStrength + 3);

                // Pass turn
                context.player1.passAction();

                // At the start of next turn, bonus should be gone
                expect(context.ladyDecisiveDog.getStrength()).toBe(initialStrength);
            });
        });

        describe('Tramp Enterprising Dog with only one other character in play', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['lady_decisive dog'],
                        hand: ['tramp_enterprising dog'],
                        inkwell: ['elsa_snow queen', 'basil_practiced detective']
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should give +1 strength when only one other character is in play', function () {
                const { context } = contextRef;

                const initialStrength = context.ladyDecisiveDog.getStrength();

                context.player1.clickCard(context.trampEnterprisingDog);
                context.player1.clickPrompt('Play Tramp');

                // Both Lady's and Tramp's abilities trigger - choose Tramp's ability
                context.player1.clickPrompt('[NO TIME FOR WISECRACKS] When you play this character, chosen character of yours gets +1 <STRENGTH> this turn for each other character you have in play.');

                expect(context.player1).toHavePrompt('[NO TIME FOR WISECRACKS] When you play this character, chosen character of yours gets +1 <STRENGTH> this turn for each other character you have in play.');
                context.player1.clickCard(context.ladyDecisiveDog);

                // Lady should have +1 strength from Tramp's ability (only 1 other character: Tramp) + 1 from her own ability = +2 total
                expect(context.ladyDecisiveDog.getStrength()).toBe(initialStrength + 2);
            });
        });
    });
});

