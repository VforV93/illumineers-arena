describe('Dash Parr Lava Runner', function() {
    integration(function(contextRef) {
        describe('[Record Time] - can quest the turn he is played', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['dash parr_lava runner'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should allow Dash to quest the same turn he is played', function () {
                const { context } = contextRef;

                const initialLore = context.player1Object.lore;

                // Play Dash from hand
                context.player1.clickCard(context.dashParrLavaRunner);
                context.player1.clickPrompt('Play Dash Parr');

                expect(context.dashParrLavaRunner).toBeInZone('character');

                // Dash should be able to quest immediately (Record Time)
                context.player1.clickCard(context.dashParrLavaRunner);
                expect(context.player1).toHaveEnabledPromptButton('Quest');
                context.player1.clickPrompt('Quest');

                // Should gain 2 lore (Dash's quest value)
                expect(context.player1Object.lore).toBe(initialLore + 2);
            });
        });

        describe('[Rush] - can challenge the turn he is played', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['dash parr_lava runner'],
                        inkwell: 5
                    },
                    player2: {
                        character: [{ card: 'elsa_snow queen', exerted: true }]
                    }
                });
            });

            it('should allow Dash to challenge the same turn he is played', function () {
                const { context } = contextRef;

                // Play Dash from hand
                context.player1.clickCard(context.dashParrLavaRunner);
                context.player1.clickPrompt('Play Dash Parr');

                // Dash should be able to challenge immediately (Rush)
                context.player1.clickCard(context.dashParrLavaRunner);
                expect(context.player1).toHaveEnabledPromptButton('Challenge');
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.elsaSnowQueen);

                // Dash (3 STR) vs Elsa (3 WP) — Elsa should be banished
                expect(context.elsaSnowQueen).toBeInZone('discard');
            });
        });

        describe('[Record Time + Rush] - both Quest and Challenge available the turn played', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['dash parr_lava runner'],
                        inkwell: 5
                    },
                    player2: {
                        character: [{ card: 'elsa_snow queen', exerted: true }]
                    }
                });
            });

            it('should offer both Quest and Challenge when played', function () {
                const { context } = contextRef;

                // Play Dash from hand
                context.player1.clickCard(context.dashParrLavaRunner);
                context.player1.clickPrompt('Play Dash Parr');

                // Click Dash — should see both Quest and Challenge
                context.player1.clickCard(context.dashParrLavaRunner);
                expect(context.player1).toHaveEnabledPromptButtons(['Challenge', 'Quest', 'Cancel']);
            });
        });

        describe('[Record Time] - normal character without Record Time cannot quest when fresh', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['stitch_rock star'],
                        inkwell: 7
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should not allow a normal character to quest the turn it is played', function () {
                const { context } = contextRef;

                // Play Stitch from hand
                context.player1.clickCard(context.stitchRockStar);
                context.player1.clickPrompt('Play Stitch');

                expect(context.stitchRockStar).toBeInZone('character');

                // Stitch is fresh and has no Rush or Record Time — should not be selectable at all
                expect(context.player1).toBeAbleToSelectNoneOf([context.stitchRockStar]);
            });
        });

        describe('[Record Time] - Dash can still quest normally on subsequent turns', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['dash parr_lava runner'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should quest normally when dry (not fresh)', function () {
                const { context } = contextRef;

                const initialLore = context.player1Object.lore;

                // Dash is already dry (placed in character zone at setup)
                context.player1.clickCard(context.dashParrLavaRunner);
                expect(context.player1).toHaveEnabledPromptButton('Quest');
                context.player1.clickPrompt('Quest');

                expect(context.player1Object.lore).toBe(initialLore + 2);
                expect(context.dashParrLavaRunner.exerted).toBe(true);
            });
        });

        describe('[Record Time] - questing gains correct lore amount', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['dash parr_lava runner'],
                        inkwell: 5,
                        lore: 5
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should gain exactly 2 lore when questing (quest value = 2)', function () {
                const { context } = contextRef;

                expect(context.player1Object.lore).toBe(5);

                // Play and immediately quest
                context.player1.clickCard(context.dashParrLavaRunner);
                context.player1.clickPrompt('Play Dash Parr');
                context.player1.clickCard(context.dashParrLavaRunner);
                context.player1.clickPrompt('Quest');

                expect(context.player1Object.lore).toBe(7);
                expect(context.dashParrLavaRunner.exerted).toBe(true);
            });
        });

        describe('[Rush + Record Time] - challenge deals correct damage', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['dash parr_lava runner'],
                        inkwell: 5
                    },
                    player2: {
                        // Elsa: 2 STR, 3 WP — survives Dash's 3 damage
                        character: [{ card: 'stitch_rock star', exerted: true }]
                    }
                });
            });

            it('should deal 3 damage (STR) when challenging and take damage back', function () {
                const { context } = contextRef;

                // Play Dash and challenge Stitch
                context.player1.clickCard(context.dashParrLavaRunner);
                context.player1.clickPrompt('Play Dash Parr');
                context.player1.clickCard(context.dashParrLavaRunner);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.stitchRockStar);

                // Dash (3 STR, 2 WP) vs Stitch (3 STR, 5 WP)
                // Stitch takes 3 damage (alive with 5 WP), Dash takes 3 damage (banished with 2 WP)
                expect(context.stitchRockStar.damage).toBe(3);
                expect(context.dashParrLavaRunner).toBeInZone('discard');
            });
        });
    });
});
