describe('Elisa Maza Transformed Gargoyle', function() {
    integration(function(contextRef) {
        describe('[FOREVER STRONG] - friendly characters cannot have strength reduced below printed value', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['elisa maza_transformed gargoyle', 'elsa_snow queen'],
                    },
                    player2: {
                        hand: ['sven_keen-eyed reindeer'],
                        inkwell: 5
                    }
                });
            });

            it('should prevent a friendly character\'s strength from going below its printed value', function () {
                const { context } = contextRef;

                expect(context.elsaSnowQueen.getStrength()).toBe(2); // elsa printed strength = 2

                // Player1 passes, player2 plays Sven targeting player1's Elsa
                context.player1.passAction();
                context.player2.clickCard(context.svenKeeneyedReindeer);
                context.player2.clickPrompt('Play Sven');
                context.player2.clickCard(context.elsaSnowQueen);

                // Without floor: 2 - 3 = -1 -> clamped to 0
                // With FOREVER STRONG: clamped to printed value (2)
                expect(context.elsaSnowQueen.getStrength()).toBe(2);
            });
        });

        describe('[FOREVER STRONG] - opponent characters are not protected', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['elisa maza_transformed gargoyle'],
                        hand: ['sven_keen-eyed reindeer'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['elsa_snow queen'],
                    }
                });
            });

            it('should not prevent opposing characters\' strength from being reduced', function () {
                const { context } = contextRef;

                expect(context.elsaSnowQueen.getStrength()).toBe(2);

                // Player1 plays Sven and targets player2's Elsa (not protected by player1's FOREVER STRONG)
                context.player1.clickCard(context.svenKeeneyedReindeer);
                context.player1.clickPrompt('Play Sven');
                context.player1.clickCard(context.elsaSnowQueen);

                // Player2's Elsa has no floor protection: 2 - 3 = -1 -> clamped to 0
                expect(context.elsaSnowQueen.getStrength()).toBe(0);
            });
        });

        describe('[FOREVER STRONG] - floor does not apply without Elisa in play', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['elsa_snow queen'],
                    },
                    player2: {
                        hand: ['sven_keen-eyed reindeer'],
                        inkwell: 5
                    }
                });
            });

            it('should allow friendly character strength to be reduced below printed when Elisa is not in play', function () {
                const { context } = contextRef;

                expect(context.elsaSnowQueen.getStrength()).toBe(2);

                // Player1 passes, player2 plays Sven targeting player1's Elsa (no Elisa in play)
                context.player1.passAction();
                context.player2.clickCard(context.svenKeeneyedReindeer);
                context.player2.clickPrompt('Play Sven');
                context.player2.clickCard(context.elsaSnowQueen);

                // No FOREVER STRONG floor: 2 - 3 = -1 -> clamped to 0 by default
                expect(context.elsaSnowQueen.getStrength()).toBe(0);
            });
        });

        describe('[STONE BY DAY] - cannot ready with 3+ cards in hand', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'elisa maza_transformed gargoyle', exerted: true }],
                        hand: ['stitch_rock star', 'elsa_snow queen', 'doc_bold knight'],
                        deck: ['basil_practiced detective']
                    },
                    player2: {
                        character: ['ariel_adventurous collector']
                    }
                });
            });

            it('should prevent Elisa from readying when player has 3 or more cards in hand', function () {
                const { context } = contextRef;

                expect(context.elisaMazaTransformedGargoyle.exerted).toBe(true);
                expect(context.player1.hand.length).toBe(3);

                // Pass to next turn - at start of turn player draws (now has 4 cards)
                context.player1.passAction();
                context.player2.passAction();

                expect(context.player1.hand.length).toBe(4);

                // Elisa should still be exerted (can't ready with 3+ cards)
                expect(context.elisaMazaTransformedGargoyle.exerted).toBe(true);
            });
        });

        describe('[STONE BY DAY] - can ready with fewer than 3 cards', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'elisa maza_transformed gargoyle', exerted: true }],
                        hand: ['stitch_rock star']
                    },
                    player2: {
                        character: ['ariel_adventurous collector']
                    }
                });
            });

            it('should allow Elisa to ready when player has fewer than 3 cards in hand', function () {
                const { context } = contextRef;

                expect(context.elisaMazaTransformedGargoyle.exerted).toBe(true);
                expect(context.player1.hand.length).toBe(1);

                // Pass to next turn - player will draw 1 card (now has 2 total, which is < 3)
                context.player1.passAction();
                context.player2.passAction();

                expect(context.player1.hand.length).toBe(2);
                expect(context.elisaMazaTransformedGargoyle.exerted).toBe(false);
            });
        });

        describe('[STONE BY DAY] - stays exerted with exactly 3 cards', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['ariel_adventurous collector']
                    },
                    player2: {
                        character: [{ card: 'elisa maza_transformed gargoyle', exerted: true }],
                        hand: ['stitch_rock star', 'elsa_snow queen', 'doc_bold knight'],
                        deck: ['basil_practiced detective']
                    }
                });
            });

            it('should prevent Elisa from readying when player has exactly 3 cards in hand', function () {
                const { context } = contextRef;

                expect(context.elisaMazaTransformedGargoyle.exerted).toBe(true);
                expect(context.player2.hand.length).toBe(3);

                // Pass to player 2's turn
                context.player1.passAction();

                // At start of player 2's turn, after drawing they have 4 cards
                expect(context.player2.hand.length).toBe(4);
                expect(context.elisaMazaTransformedGargoyle.exerted).toBe(true);
            });
        });
    });
});
