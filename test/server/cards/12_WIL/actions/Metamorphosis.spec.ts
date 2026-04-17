describe('Metamorphosis', function () {
    integration(function (contextRef) {
        // =====================================================================
        // Happy path — Shift a character from discard onto same-named in play
        // =====================================================================
        describe('happy path - shifts a character from discard for free', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['metamorphosis'],
                        // aladdin_brave rescuer has Shift keyword (cost 3, Shift)
                        discard: ['aladdin_brave rescuer'],
                        // aladdin_fearless navigator is the same-named shift target in play
                        character: ['aladdin_fearless navigator'],
                        inkwell: 3,
                    },
                    player2: {},
                });
            });

            it('should prompt to choose a Shift character from discard then shift it onto a same-named character', function () {
                const { context } = contextRef;

                const inkBefore = context.player1.player.readyInksCount;

                context.player1.clickCard(context.metamorphosis);
                context.player1.clickPrompt('Play Metamorphosis');

                // Step 1: select the Shift character from discard
                expect(context.player1).toBeAbleToSelect(context.aladdinBraveRescuer);
                context.player1.clickCard(context.aladdinBraveRescuer);

                // Step 2: select the shift target in play ("Shift Aladdin to" prompt fires automatically)
                expect(context.player1).toBeAbleToSelect(context.aladdinFearlessNavigator);
                context.player1.clickCard(context.aladdinFearlessNavigator);

                // Brave Rescuer is now the top card in play
                expect(context.aladdinBraveRescuer).toBeInZone('character');
                // Fearless Navigator is underneath (shift zone)
                expect(context.aladdinFearlessNavigator).toBeInZone('shift');
                // Metamorphosis resolves to discard
                expect(context.metamorphosis).toBeInZone('discard');

                // Only Metamorphosis ink cost (3) was paid — shift itself is free
                expect(context.player1.player.readyInksCount).toBe(inkBefore - 3);
            });
        });

        // =====================================================================
        // Only Shift characters are selectable from discard
        // =====================================================================
        describe('only characters with Shift keyword are selectable from discard', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['metamorphosis'],
                        discard: ['aladdin_brave rescuer', 'aladdin_cornered swordsman'],
                        character: ['aladdin_fearless navigator'],
                        inkwell: 3,
                    },
                    player2: {},
                });
            });

            it('should only allow selecting Shift characters from discard', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.metamorphosis);
                context.player1.clickPrompt('Play Metamorphosis');

                // Brave Rescuer has Shift — selectable
                expect(context.player1).toBeAbleToSelect(context.aladdinBraveRescuer);
                // Cornered Swordsman has no Shift — not selectable
                expect(context.player1).not.toBeAbleToSelect(context.aladdinCorneredSwordsman);
            });
        });

        // =====================================================================
        // Shift character not selectable when no valid shift target exists in play
        // =====================================================================
        describe('Shift character not selectable when no same-named character is in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['metamorphosis'],
                        discard: ['aladdin_brave rescuer'],
                        // no Aladdin in play — no valid shift target
                        character: ['pete_games referee'],
                        inkwell: 3,
                    },
                    player2: {},
                });
            });

            it('should not allow selecting a Shift character from discard when no valid shift target exists', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.metamorphosis);
                context.player1.clickPrompt('Play Metamorphosis');

                // Brave Rescuer has Shift but no Aladdin in play to shift onto
                expect(context.player1).not.toBeAbleToSelect(context.aladdinBraveRescuer);
            });
        });

        // =====================================================================
        // Shift is free regardless of the character's printed cost
        // =====================================================================
        describe('shift cost is always free even for high-cost characters', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['metamorphosis'],
                        // aladdin_heroic outlaw costs 7 ink but shift is free via Metamorphosis
                        discard: ['aladdin_heroic outlaw'],
                        character: ['aladdin_fearless navigator'],
                        // only 3 ink — just enough for Metamorphosis itself
                        inkwell: 3,
                    },
                    player2: {},
                });
            });

            it('should complete the shift even with only 3 ink available (Metamorphosis cost)', function () {
                const { context } = contextRef;

                const inkBefore = context.player1.player.readyInksCount;

                context.player1.clickCard(context.metamorphosis);
                context.player1.clickPrompt('Play Metamorphosis');

                expect(context.player1).toBeAbleToSelect(context.aladdinHeroicOutlaw);
                context.player1.clickCard(context.aladdinHeroicOutlaw);

                context.player1.clickCard(context.aladdinFearlessNavigator);

                expect(context.aladdinHeroicOutlaw).toBeInZone('character');
                expect(context.aladdinFearlessNavigator).toBeInZone('shift');
                // Only Metamorphosis cost (3) was spent, not the 7 printed on Heroic Outlaw
                expect(context.player1.player.readyInksCount).toBe(inkBefore - 3);
            });
        });

        // =====================================================================
        // Shifted character inherits exerted state from the shift target
        // =====================================================================
        describe('shifted character inherits exerted state of the shift target', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['metamorphosis'],
                        discard: ['aladdin_brave rescuer'],
                        character: [{ card: 'aladdin_fearless navigator', exerted: true }],
                        inkwell: 3,
                    },
                    player2: {},
                });
            });

            it('should inherit the exerted state from the underlying character', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.metamorphosis);
                context.player1.clickPrompt('Play Metamorphosis');

                context.player1.clickCard(context.aladdinBraveRescuer);
                context.player1.clickCard(context.aladdinFearlessNavigator);

                // Brave Rescuer inherits the exerted state of Fearless Navigator
                expect(context.aladdinBraveRescuer).toBeInZone('character');
                expect(context.aladdinBraveRescuer.exerted).toBe(true);
                expect(context.aladdinFearlessNavigator).toBeInZone('shift');
            });
        });

        // =====================================================================
        // Opponent's Shift characters are not targetable (own discard only)
        // =====================================================================
        describe('only own discard characters are valid targets', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['metamorphosis'],
                        discard: [],
                        character: ['aladdin_fearless navigator'],
                        inkwell: 3,
                    },
                    player2: {
                        discard: ['aladdin_brave rescuer'],
                    },
                });
            });

            it('should not allow targeting a Shift character in the opponent\'s discard', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.metamorphosis);
                context.player1.clickPrompt('Play Metamorphosis');

                // Opponent's Brave Rescuer is not selectable
                expect(context.player1).not.toBeAbleToSelect(context.aladdinBraveRescuer);
            });
        });

        // =====================================================================
        // Shift target must be own character — opponent's same-named not valid
        // =====================================================================
        describe('shift target must be a character the player controls', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['metamorphosis'],
                        discard: ['aladdin_brave rescuer'],
                        character: [],
                        inkwell: 3,
                    },
                    player2: {
                        // opponent controls an Aladdin — cannot be used as shift target
                        character: ['aladdin_fearless navigator'],
                    },
                });
            });

            it('should not allow shifting onto an opponent\'s character', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.metamorphosis);
                context.player1.clickPrompt('Play Metamorphosis');

                // Brave Rescuer is not selectable because the only Aladdin in play belongs to opponent
                expect(context.player1).not.toBeAbleToSelect(context.aladdinBraveRescuer);
            });
        });
    });
});
