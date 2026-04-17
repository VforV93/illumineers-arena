describe('Gaetan Moliere Clever Burrower', function () {
    integration(function (contextRef) {
        // =====================================================================
        // [Evasive] keyword
        // =====================================================================
        describe('[Evasive] - Gaetan Moliere has the Evasive keyword', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['gaetan moliere_clever burrower']
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should have the Evasive keyword', function () {
                const { context } = contextRef;

                expect(context.gaetanMoliereCleverBurrower.hasSomeKeyword('evasive')).toBeTrue();
            });
        });

        // =====================================================================
        // [Evasive] - non-Evasive character CANNOT challenge Gaetan
        // =====================================================================
        describe('[Evasive] - non-Evasive character cannot challenge Gaetan', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'gaetan moliere_clever burrower', exerted: true }]
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should not allow a non-Evasive character to challenge Gaetan', function () {
                const { context } = contextRef;

                context.player1.passAction();

                // Pete has no Evasive — Gaetan (Evasive) is not a valid challenge target
                // so Challenge button should not be available for Pete
                context.player2.clickCard(context.peteGamesReferee);
                expect(context.player2).not.toHaveEnabledPromptButton('Challenge');
            });
        });

        // =====================================================================
        // [Unearth] - draw 2 then discard 2 when questing (optional)
        // =====================================================================
        describe('[Unearth] - draw 2 and discard 2 when Gaetan quests', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['gaetan moliere_clever burrower'],
                        hand: ['elsa_snow queen', 'pete_games referee'],
                        deck: ['doc_bold knight', 'basil_practiced detective']
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should draw 2 cards then discard 2 when the ability is triggered', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;
                const initialDeckSize = context.player1.deck.length;

                context.player1.clickCard(context.gaetanMoliereCleverBurrower);
                context.player1.clickPrompt('Quest');

                // Unearth is optional — accept the trigger
                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Trigger');

                // Should have drawn 2 cards
                expect(context.player1.hand.length).toBe(initialHandSize + 2);
                expect(context.player1.deck.length).toBe(initialDeckSize - 2);

                // Should be prompted to discard 2 cards
                expect(context.player1).toHavePrompt('Choose 2 cards to discard for Gaetan Moliere Clever Burrower\'s effect');

                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickCard(context.peteGamesReferee);
                context.player1.clickPrompt('Done');

                expect(context.elsaSnowQueen).toBeInZone('discard');
                expect(context.peteGamesReferee).toBeInZone('discard');

                // Net hand size: drew 2, discarded 2 — unchanged
                expect(context.player1.hand.length).toBe(initialHandSize);
            });
        });

        // =====================================================================
        // [Unearth] - optional: can pass without drawing or discarding
        // =====================================================================
        describe('[Unearth] - can pass without drawing or discarding', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['gaetan moliere_clever burrower'],
                        hand: ['elsa_snow queen'],
                        deck: ['doc_bold knight', 'basil_practiced detective']
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should not draw or discard when the ability is passed', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;
                const initialDeckSize = context.player1.deck.length;

                context.player1.clickCard(context.gaetanMoliereCleverBurrower);
                context.player1.clickPrompt('Quest');

                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Pass');

                // Hand and deck should be unchanged
                expect(context.player1.hand.length).toBe(initialHandSize);
                expect(context.player1.deck.length).toBe(initialDeckSize);
            });
        });
    });
});
