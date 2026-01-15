describe('Rhino - One-Sixteenth Wolf', function() {
    integration(function(contextRef) {
        describe('Rhino [TINY HOWL] when played ability', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['rhino_one-sixteenth wolf'],
                        inkwell: 1
                    },
                    player2: {
                        character: ['stitch_carefree surfer']
                    }
                });
            });

            it('should reduce opposing character strength by 1 until start of target\'s next turn', function () {
                const { context } = contextRef;

                const rhino = context.rhinoOnesixteenthWolf;
                const stitch = context.stitchCarefreeSurfer;

                const initialStrength = stitch.getStrength();

                context.player1.clickCard(rhino);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Rhino',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Rhino');

                // Should be prompted to select an opposing character
                expect(context.player1).toBeAbleToSelectExactly([stitch]);
                context.player1.clickCard(stitch);

                // Rhino should be in character zone
                expect(rhino).toBeInZone('character');

                // Stitch should have -1 strength immediately
                expect(stitch.getStrength()).toBe(initialStrength - 1);

                // Pass to player 2's turn - effect should still be active
                context.player1.passAction();
                expect(stitch.getStrength()).toBe(initialStrength - 1);

                // Pass player 2's turn
                context.player2.passAction();

                // At start of player 2's next turn (after player 1's turn), effect should expire
                expect(stitch.getStrength()).toBe(initialStrength);
            });
        });

        describe('Rhino [TINY HOWL] with multiple opposing characters', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['rhino_one-sixteenth wolf'],
                        inkwell: 1
                    },
                    player2: {
                        character: ['stitch_carefree surfer', 'elsa_snow queen', 'jasmine_queen of agrabah']
                    }
                });
            });

            it('should allow choosing which opposing character to debuff', function () {
                const { context } = contextRef;

                const rhino = context.rhinoOnesixteenthWolf;
                const stitch = context.stitchCarefreeSurfer;
                const elsa = context.elsaSnowQueen;
                const jasmine = context.jasmineQueenOfAgrabah;

                const stitchStrength = stitch.getStrength();
                const elsaStrength = elsa.getStrength();
                const jasmineStrength = jasmine.getStrength();

                context.player1.clickCard(rhino);
                context.player1.clickPrompt('Play Rhino');

                // Should be able to select any opposing character
                expect(context.player1).toBeAbleToSelectExactly([stitch, elsa, jasmine]);
                context.player1.clickCard(elsa);

                // Only Elsa should be affected
                expect(elsa.getStrength()).toBe(elsaStrength - 1);
                expect(stitch.getStrength()).toBe(stitchStrength);
                expect(jasmine.getStrength()).toBe(jasmineStrength);

                // Pass to player 2's turn - only Elsa still affected
                context.player1.passAction();
                expect(elsa.getStrength()).toBe(elsaStrength - 1);
                expect(stitch.getStrength()).toBe(stitchStrength);
                expect(jasmine.getStrength()).toBe(jasmineStrength);

                // Pass player 2's turn - effect expires at start of player 2's next turn
                context.player2.passAction();
                expect(elsa.getStrength()).toBe(elsaStrength);
                expect(stitch.getStrength()).toBe(stitchStrength);
                expect(jasmine.getStrength()).toBe(jasmineStrength);
            });
        });

        describe('Rhino [TINY HOWL] with characters entering play after effect', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['rhino_one-sixteenth wolf'],
                        inkwell: 1
                    },
                    player2: {
                        hand: ['stitch_carefree surfer'],
                        character: ['elsa_snow queen'],
                        inkwell: 7
                    }
                });
            });

            it('should not affect characters that enter play after Rhino is played', function () {
                const { context } = contextRef;

                const rhino = context.rhinoOnesixteenthWolf;
                const elsa = context.elsaSnowQueen;
                const stitch = context.stitchCarefreeSurfer;

                const elsaStrength = elsa.getStrength();

                // Play Rhino and target Elsa
                context.player1.clickCard(rhino);
                context.player1.clickPrompt('Play Rhino');
                context.player1.clickCard(elsa);

                expect(elsa.getStrength()).toBe(elsaStrength - 1);

                // Pass to player 2
                context.player1.passAction();

                // Player 2 plays Stitch
                context.player2.clickCard(stitch);
                context.player2.clickPrompt('Play Stitch');

                const stitchStrength = stitch.getStrength();

                // Stitch should not be affected by Rhino's ability
                expect(stitch.getStrength()).toBe(stitchStrength);
                // Elsa should still be affected
                expect(elsa.getStrength()).toBe(elsaStrength - 1);

                // Pass player 2's turn
                context.player2.passAction();

                // Effect expires at start of player 2's next turn
                expect(elsa.getStrength()).toBe(elsaStrength);
            });
        });
    });
});
