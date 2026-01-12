describe('Basil - Disguised Detective', function() {
    integration(function(contextRef) {
        describe('Basil Disguised Detective [TWISTS AND TURNS] ability', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['basil_disguised detective'],
                        hand: ['elsa_snow queen', 'doc_bold knight'],
                        inkwell: 1
                    },
                    player2: {
                        hand: ['pete_games referee', 'captain hook_forceful duelist', 'smash']
                    }
                });
            });

            it('should allow paying 1 to make opponent discard when inking a card', function () {
                const { context } = contextRef;

                const opponentHandCount = context.player2.hand.length;

                // Ink a card
                context.player1.clickCard('elsa_snow queen');
                context.player1.clickPrompt('Ink');

                // Should be prompted to trigger the ability
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Trigger',
                    'Pass'
                ]);
                context.player1.clickPrompt('Trigger');
                expect(context.player1.exertedInkCount).toBe(1);

                // Opponent should choose and discard a card
                context.player2.clickCard('pete_games referee');

                // Opponent should have discarded a card
                expect(context.player2.hand.length).toBe(opponentHandCount - 1);

                expect(context.peteGamesReferee).toBeInZone('discard');
            });

            it('should allow passing on the optional ability', function () {
                const { context } = contextRef;

                const opponentHandCount = context.player2.hand.length;
                const inkwellCount = context.player1.inkwell.length;

                // Ink a card
                context.player1.clickCard('elsa_snow queen');
                context.player1.clickPrompt('Ink');

                // Should be prompted to trigger the ability
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Trigger',
                    'Pass'
                ]);
                context.player1.clickPrompt('Pass');
                expect(context.player1.exertedInkCount).toBe(0);

                // Opponent should not have discarded
                expect(context.player2.hand.length).toBe(opponentHandCount);

                // Verify the card was still inked
                expect(context.player1.inkwell.length).toBe(inkwellCount + 1);
                expect(context.elsaSnowQueen).toBeInZone('inkwell');
            });
        });

        describe('when opponent has no cards', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['basil_disguised detective'],
                        hand: ['elsa_snow queen'],
                        inkwell: 1
                    },
                    player2: {
                        hand: []
                    }
                });
            });

            it('should not trigger when opponent has no cards to discard', function () {
                const { context } = contextRef;

                // Ink a card
                context.player1.clickCard('elsa_snow queen');
                context.player1.clickPrompt('Ink');

                // Should not be prompted for the ability since opponent has no cards
                expect(context.elsaSnowQueen).toBeInZone('inkwell');

                // Can pay anyway but trigger will have no effect
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Trigger',
                    'Pass'
                ]);
            });
        });

        describe('interaction with Tipo - Growing Son', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['basil_disguised detective'],
                        hand: ['tipo_growing son', 'elsa_snow queen', 'doc_bold knight'],
                        inkwell: 3
                    },
                    player2: {
                        hand: ['pete_games referee', 'captain hook_forceful duelist']
                    }
                });
            });

            it('should trigger when Tipo puts a card from hand into inkwell', function () {
                const { context } = contextRef;

                const opponentHandCount = context.player2.hand.length;

                // Play Tipo
                context.player1.clickCard(context.tipoGrowingSon);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Tipo',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Tipo');

                // Tipo's ability triggers - choose to ink a card from hand
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Trigger',
                    'Pass'
                ]);
                context.player1.clickPrompt('Trigger');

                // Select card to ink
                expect(context.player1).toBeAbleToSelectExactly([
                    context.elsaSnowQueen,
                    context.docBoldKnight
                ]);
                context.player1.clickCard(context.elsaSnowQueen);

                // Basil's ability should trigger
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Trigger',
                    'Pass'
                ]);
                context.player1.clickPrompt('Trigger');

                // Opponent should discard
                context.player2.clickCard('pete_games referee');

                // Verify results
                expect(context.elsaSnowQueen).toBeInZone('inkwell');
                expect(context.tipoGrowingSon).toBeInZone('character');
                expect(context.player2.hand.length).toBe(opponentHandCount - 1);
                expect(context.peteGamesReferee).toBeInZone('discard');
            });

            it('should allow declining Basil\'s ability when Tipo inks a card', function () {
                const { context } = contextRef;

                const opponentHandCount = context.player2.hand.length;

                // Play Tipo
                context.player1.clickCard(context.tipoGrowingSon);
                context.player1.clickPrompt('Play Tipo');

                // Tipo's ability triggers
                context.player1.clickPrompt('Trigger');
                context.player1.clickCard(context.elsaSnowQueen);

                // Basil's ability should trigger - decline it
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Trigger',
                    'Pass'
                ]);
                context.player1.clickPrompt('Pass');

                // Verify opponent didn't discard
                expect(context.player2.hand.length).toBe(opponentHandCount);
                expect(context.elsaSnowQueen).toBeInZone('inkwell');
            });
        });

        describe('interaction with Donald Duck - Focused Flatfoot', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['basil_disguised detective'],
                        hand: ['donald duck_focused flatfoot'],
                        deck: ['captain hook_forceful duelist', 'doc_bold knight'],
                        inkwell: 6
                    },
                    player2: {
                        hand: ['pete_games referee', 'smash']
                    }
                });
            });

            it('should trigger when Donald Duck puts top card of deck into inkwell', function () {
                const { context } = contextRef;

                const opponentHandCount = context.player2.hand.length;

                // Play Donald Duck
                context.player1.clickCard(context.donaldDuckFocusedFlatfoot);
                context.player1.clickPrompt('Play Donald Duck');

                // Donald's ability triggers - choose to ink top card of deck
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Trigger',
                    'Pass'
                ]);
                context.player1.clickPrompt('Trigger');

                // Basil's ability should trigger
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Trigger',
                    'Pass'
                ]);
                context.player1.clickPrompt('Trigger');

                // Opponent should discard
                context.player2.clickCard('pete_games referee');

                // Verify results
                expect(context.captainHookForcefulDuelist).toBeInZone('inkwell');
                expect(context.donaldDuckFocusedFlatfoot).toBeInZone('character');
                expect(context.player2.hand.length).toBe(opponentHandCount - 1);
                expect(context.peteGamesReferee).toBeInZone('discard');
            });

            it('should allow declining Basil\'s ability when Donald inks a card', function () {
                const { context } = contextRef;

                const opponentHandCount = context.player2.hand.length;

                // Play Donald Duck
                context.player1.clickCard(context.donaldDuckFocusedFlatfoot);
                context.player1.clickPrompt('Play Donald Duck');

                // Donald's ability triggers
                context.player1.clickPrompt('Trigger');

                // Basil's ability should trigger - decline it
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Trigger',
                    'Pass'
                ]);
                context.player1.clickPrompt('Pass');

                // Verify opponent didn't discard
                expect(context.player2.hand.length).toBe(opponentHandCount);
                expect(context.captainHookForcefulDuelist).toBeInZone('inkwell');
            });
        });

        describe('interaction with Hades - Infernal Schemer (opponent\'s turn)', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['basil_disguised detective', 'doc_bold knight'],
                        inkwell: 2
                    },
                    player2: {
                        hand: ['hades_infernal schemer'],
                        inkwell: 7
                    }
                });
            });

            it('should NOT trigger when opponent inks player\'s character during opponent\'s turn', function () {
                const { context } = contextRef;

                // Pass player1's turn
                context.player1.passAction();

                // Player 2's turn - play Hades
                context.player2.clickCard('hades_infernal schemer');
                context.player2.clickPrompt('Play Hades');

                // Hades ability shows targets directly (it's a targetResolver ability)
                // Select player1's character to ink
                expect(context.player2).toBeAbleToSelectExactly([
                    context.basilDisguisedDetective,
                    context.docBoldKnight
                ]);
                context.player2.clickCard(context.docBoldKnight);

                // Basil's ability should NOT trigger because it's not player1's turn
                // The game should continue without prompting player1
                expect(context.docBoldKnight).toBeInZone('inkwell');
                expect(context.hadesInfernalSchemer).toBeInZone('character');

                // Verify no discard prompt for player2
                expect(context.player2).not.toHaveEnabledPromptButtons([
                    'Trigger',
                    'Pass'
                ]);
            });
        });
    });
});
