describe('Buzz\'s Arm', function () {
    integration(function (contextRef) {
        // =====================================================================
        // [Missing Piece]
        // =====================================================================
        describe('[Missing Piece] - can play for free when Buzz Lightyear was banished this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['buzz\'s arm'],
                        // Buzz Lightyear (S:7, W:5) — needs to be banished this turn
                        character: ['buzz lightyear_jungle ranger'],
                        inkwell: 0
                    },
                    player2: {
                        // Strong enough to banish Buzz in a challenge (W:5, need S:5+)
                        // Use a character with high enough strength: Mr. Incredible (S:4, W:5) is not quite enough
                        // We need S >= 5. Pete (S:3) is not enough. Use Buzz's own S:7 against a W:5 target.
                        // Actually we need something that banishes Buzz (W:5) — need a challenger with S >= 5.
                        // Use an action or set up the challenge so Buzz is banished.
                        // Workaround: give player2 a character with S >= 5, or give Buzz damage first.
                        character: [{ card: 'buzz lightyear_jungle ranger', exerted: true, damage: 4 }]
                    }
                });
            });

            it('should offer the free play option when a Buzz Lightyear was banished this turn', function () {
                const { context } = contextRef;

                // Player1's Buzz challenges player2's already-damaged Buzz (4 damage on 5 willpower)
                // Player1 Buzz (S:7) deals 7 damage to player2 Buzz (4+7=11 > W:5) — banished
                context.player1.clickCard(context.player1.findCardByName('buzz lightyear_jungle ranger'));
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.player2.findCardByName('buzz lightyear_jungle ranger'));

                // Player2's Buzz Lightyear is now banished
                expect(context.player2.findCardByName('buzz lightyear_jungle ranger')).toBeInZone('discard');

                // Now click Buzz's Arm — Missing Piece option should appear (0 ink available but free)
                context.player1.clickCard(context.buzzsArm);

                expect(context.player1).toHaveEnabledPromptButton('[Missing Piece] If a character named Buzz Lightyear was banished this turn, play this item for free.');
            });
        });

        describe('[Missing Piece] - plays for free when Buzz Lightyear was banished', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['buzz\'s arm'],
                        character: ['buzz lightyear_jungle ranger'],
                        inkwell: 0
                    },
                    player2: {
                        character: [{ card: 'buzz lightyear_jungle ranger', exerted: true, damage: 4 }]
                    }
                });
            });

            it('should play the item for free after a Buzz Lightyear banishment', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.player1.findCardByName('buzz lightyear_jungle ranger'));
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.player2.findCardByName('buzz lightyear_jungle ranger'));

                context.player1.clickCard(context.buzzsArm);
                context.player1.clickPrompt('[Missing Piece] If a character named Buzz Lightyear was banished this turn, play this item for free.');

                expect(context.buzzsArm).toBeInZone('item');
                expect(context.player1.exertedInkCount).toBe(0);
            });
        });

        describe('[Missing Piece] - not available when no Buzz Lightyear was banished this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['buzz\'s arm'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should not offer the free play option when no Buzz Lightyear was banished', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.buzzsArm);

                expect(context.player1).not.toHaveEnabledPromptButton('[Missing Piece] If a character named Buzz Lightyear was banished this turn, play this item for free.');
                // Normal play is available
                expect(context.player1).toHaveEnabledPromptButton('Play Buzz\'s Arm');
            });
        });

        describe('[Missing Piece] - requires normal ink cost when no Buzz Lightyear was banished', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['buzz\'s arm'],
                        inkwell: 2
                    },
                    player2: {}
                });
            });

            it('should pay the normal 2 ink cost when Missing Piece condition is not met', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.buzzsArm);
                context.player1.clickPrompt('Play Buzz\'s Arm');

                expect(context.buzzsArm).toBeInZone('item');
                expect(context.player1.exertedInkCount).toBe(2);
            });
        });

        // =====================================================================
        // [Some Assembly Required]
        // =====================================================================
        describe('[Some Assembly Required] - reduces cost of next action by 1', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['buzz\'s arm'],
                        hand: ['fire the cannons!'],  // cost 1 action
                        inkwell: 5
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should reduce cost of next action by 1', function () {
                const { context } = contextRef;

                // Activate Some Assembly Required (exert Buzz's Arm — no ink cost)
                context.player1.clickCard(context.buzzsArm);
                context.player1.clickPrompt('[Some Assembly Required] <EXERT> — You pay 1 <INK_COST> less for the next action or item you play this turn.');

                expect(context.buzzsArm.exerted).toBeTrue();

                // Play Fire the Cannons! (printed cost 1, should cost 0 with discount)
                context.player1.clickCard(context.fireTheCannons);
                context.player1.clickPrompt('Play Fire the Cannons!');

                // Choose target for Fire the Cannons!
                context.player1.clickCard(context.elsaSnowQueen);

                // 0 ink spent (1 - 1 discount)
                expect(context.player1.exertedInkCount).toBe(0);
            });
        });

        describe('[Some Assembly Required] - reduces cost of next item by 1', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['buzz\'s arm'],
                        hand: ['lantern'],  // cost 2 item — discounted to 1
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should reduce cost of next item by 1', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.buzzsArm);
                context.player1.clickPrompt('[Some Assembly Required] <EXERT> — You pay 1 <INK_COST> less for the next action or item you play this turn.');

                // Play Lantern (printed cost 2, discounted to 1)
                context.player1.clickCard(context.lantern);
                context.player1.clickPrompt('Play Lantern');

                // 1 ink spent (2 - 1 discount)
                expect(context.player1.exertedInkCount).toBe(1);
                expect(context.lantern).toBeInZone('item');
            });
        });

        describe('[Some Assembly Required] - discount only applies to the next 1 action/item', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['buzz\'s arm'],
                        hand: ['lantern', 'fire the cannons!'],  // two plays
                        inkwell: 10
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should only discount the first action/item played, not the second', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.buzzsArm);
                context.player1.clickPrompt('[Some Assembly Required] <EXERT> — You pay 1 <INK_COST> less for the next action or item you play this turn.');

                // First play: Lantern (printed 2, discounted to 1)
                context.player1.clickCard(context.lantern);
                context.player1.clickPrompt('Play Lantern');

                const inkAfterFirstPlay = context.player1.exertedInkCount;
                expect(inkAfterFirstPlay).toBe(1);  // Lantern cost 2 - 1 = 1

                // Second play: Fire the Cannons! (printed 1, no discount — limit is 1 per round)
                context.player1.clickCard(context.fireTheCannons);
                context.player1.clickPrompt('Play Fire the Cannons!');
                context.player1.clickCard(context.elsaSnowQueen);

                // Total ink spent: 1 (Lantern discounted) + 1 (Fire the Cannons at full cost) = 2
                expect(context.player1.exertedInkCount).toBe(2);
            });
        });
    });
});
