describe('Ready Phase (Regroup Phase)', function() {
    integration(function(contextRef) {
        describe('Normal ready phase behavior - all cards ready', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            { card: 'elsa_snow queen', exerted: true },
                            { card: 'doc_bold knight', exerted: true }
                        ],
                        item: [
                            { card: 'lantern', exerted: true }
                        ]
                    },
                    player2: {
                        character: ['pluto_guard dog']
                    }
                });
            });

            it('should ready all exerted characters and items at the start of turn', function () {
                const { context } = contextRef;

                const elsaChar = context.elsaSnowQueen;
                const docChar = context.docBoldKnight;
                const lanternItem = context.lantern;

                // Verify starting state - all exerted
                expect(elsaChar.exerted).toBe(true);
                expect(docChar.exerted).toBe(true);
                expect(lanternItem.exerted).toBe(true);

                // Pass to next turn
                context.player1.passAction();
                context.player2.passAction();

                // At the start of player 1's next turn, all cards should be ready
                expect(elsaChar.exerted).toBe(false);
                expect(docChar.exerted).toBe(false);
                expect(lanternItem.exerted).toBe(false);
            });
        });

        describe('Normal ready phase behavior - mixed ready and exerted characters', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            { card: 'elsa_snow queen', exerted: true },
                            { card: 'doc_bold knight', exerted: false }, // already ready
                            { card: 'basil_practiced detective', exerted: true }
                        ]
                    },
                    player2: {
                        character: ['pluto_guard dog']
                    }
                });
            });

            it('should ready only exerted characters, leaving ready characters unaffected', function () {
                const { context } = contextRef;

                const elsaChar = context.elsaSnowQueen;
                const docChar = context.docBoldKnight;
                const basilChar = context.basilPracticedDetective;

                // Verify starting state
                expect(elsaChar.exerted).toBe(true);
                expect(docChar.exerted).toBe(false);
                expect(basilChar.exerted).toBe(true);

                // Pass to next turn
                context.player1.passAction();
                context.player2.passAction();

                // All should be ready
                expect(elsaChar.exerted).toBe(false);
                expect(docChar.exerted).toBe(false);
                expect(basilChar.exerted).toBe(false);
            });
        });

        describe('Marshmallow Cranky Climber effect - opponent limited to 1 character ready', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['marshmallow_cranky climber']
                    },
                    player2: {
                        character: [
                            { card: 'elsa_snow queen', exerted: true },
                            { card: 'doc_bold knight', exerted: true },
                            { card: 'basil_practiced detective', exerted: true }
                        ],
                        item: [
                            { card: 'lantern', exerted: true }
                        ]
                    }
                });
            });

            it('should limit opponent to readying only 1 character when Marshmallow quests', function () {
                const { context } = contextRef;

                const marshmallow = context.marshmallowCrankyClimber;
                const elsaChar = context.elsaSnowQueen;
                const docChar = context.docBoldKnight;
                const basilChar = context.basilPracticedDetective;
                const lanternItem = context.lantern;

                // Verify starting state - all player2 cards are exerted
                expect(elsaChar.exerted).toBe(true);
                expect(docChar.exerted).toBe(true);
                expect(basilChar.exerted).toBe(true);
                expect(lanternItem.exerted).toBe(true);

                // Player 1 quests with Marshmallow to trigger the ability
                context.player1.clickCard(marshmallow);
                context.player1.clickPrompt('Quest');

                // End player 1's turn and move to player 2's turn
                context.player1.passAction();

                // Player 2's turn begins - they should immediately get the regroup prompt
                expect(context.player2).toHavePrompt('Choose up to 1 character(s) to ready at the start of your turn');

                // Player 2 selects one character to ready (Elsa)
                expect(context.player2).toBeAbleToSelectExactly([elsaChar, docChar, basilChar]);
                context.player2.clickCard(elsaChar);
                expect(context.player2.hasPrompt('Done')).toBe(false);
                context.player2.clickPrompt('Done');

                // Only Elsa should be ready, other characters stay exerted
                // Verify only one character ready
                expect(elsaChar.exerted).toBe(false);
                expect(docChar.exerted).toBe(true);
                expect(basilChar.exerted).toBe(true);

                // Item should always ready regardless of character limit
                expect(lanternItem.exerted).toBe(false);
            });
        });

        describe('Marshmallow Cranky Climber effect - does not affect Marshmallow\'s controller', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'marshmallow_cranky climber',
                            { card: 'elsa_snow queen', exerted: true },
                            { card: 'doc_bold knight', exerted: true }
                        ]
                    },
                    player2: {
                        character: [
                            { card: 'basil_practiced detective', exerted: true }
                        ]
                    }
                });
            });

            it('should allow Marshmallow\'s controller to ready all characters normally', function () {
                const { context } = contextRef;

                const marshmallow = context.marshmallowCrankyClimber;
                const elsaChar = context.elsaSnowQueen;
                const docChar = context.docBoldKnight;

                // Quest with Marshmallow to trigger effect on opponent
                context.player1.clickCard(marshmallow);
                context.player1.clickPrompt('Quest');

                // Verify Marshmallow is exerted after questing
                expect(marshmallow.exerted).toBe(true);

                // End player 1's turn - player 2's turn begins
                context.player1.passAction();

                // Pass player 2's action, then player 1's action to get to player 1's next turn
                context.player2.passAction();
                expect(marshmallow.exerted).toBe(false);
                expect(elsaChar.exerted).toBe(false);
                expect(docChar.exerted).toBe(false);
            });
        });

        describe('Marshmallow Cranky Climber effect - only affects opponent\'s next turn', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['marshmallow_cranky climber']
                    },
                    player2: {
                        character: [
                            { card: 'elsa_snow queen', exerted: true },
                            { card: 'doc_bold knight', exerted: true }
                        ]
                    }
                });
            });

            it('should only affect opponent\'s next ready phase, not subsequent turns', function () {
                const { context } = contextRef;

                const marshmallow = context.marshmallowCrankyClimber;
                const elsaChar = context.elsaSnowQueen;
                const docChar = context.docBoldKnight;

                // Player 1 quests with Marshmallow
                context.player1.clickCard(marshmallow);
                context.player1.clickPrompt('Quest');

                // Pass to player 2's turn
                context.player1.passAction();

                // Player 2 must choose 1 character to ready
                expect(context.player2).toHavePrompt('Choose up to 1 character(s) to ready at the start of your turn');
                context.player2.clickCard(elsaChar);
                context.player2.clickPrompt('Done');

                expect(elsaChar.exerted).toBe(false);
                expect(docChar.exerted).toBe(true);

                // Player 2 quests with Elsa to exert her again
                context.player2.clickCard(elsaChar);
                context.player2.clickPrompt('Quest');

                // Complete the turn cycle: P2 passes, P1 passes, P2's next turn begins
                context.player2.passAction();
                context.player1.passAction();
                context.player2.passAction();

                // On player 2's second turn after Marshmallow quested, effect has expired
                // Both characters should ready normally (no prompt)
                expect(elsaChar.exerted).toBe(false);
                expect(docChar.exerted).toBe(false);
            });
        });

        describe('Ready phase with only items - no characters', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [],
                        item: [
                            { card: 'lantern', exerted: true },
                            { card: 'emerald chromicon', exerted: true }
                        ]
                    },
                    player2: {
                        character: ['pluto_guard dog']
                    }
                });
            });

            it('should ready all items when player has no characters', function () {
                const { context } = contextRef;

                const lanternItem = context.lantern;
                const emeraldItem = context.emeraldChromicon;

                expect(lanternItem.exerted).toBe(true);
                expect(emeraldItem.exerted).toBe(true);

                // Pass to next turn
                context.player1.passAction();
                context.player2.passAction();

                // Both items should be ready
                expect(lanternItem.exerted).toBe(false);
                expect(emeraldItem.exerted).toBe(false);
            });
        });

        describe('Ready phase with locations', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            { card: 'elsa_snow queen', exerted: true }
                        ],
                        location: ['zootopia_police headquarters']
                    },
                    player2: {
                        character: ['pluto_guard dog']
                    }
                });
            });

            it('should ready characters alongside locations in play', function () {
                const { context } = contextRef;

                const elsaChar = context.elsaSnowQueen;
                const location = context.zootopiaPoliceHeadquarters;

                expect(elsaChar.exerted).toBe(true);
                expect(location).toBeInZone('location');

                // Pass to next turn
                context.player1.passAction();
                context.player2.passAction();

                // Character should be ready
                expect(elsaChar.exerted).toBe(false);

                // Location should still be in play
                expect(location).toBeInZone('location');
            });
        });

        describe('Marshmallow effect with mixed characters and items', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['marshmallow_cranky climber']
                    },
                    player2: {
                        character: [
                            { card: 'elsa_snow queen', exerted: true },
                            { card: 'doc_bold knight', exerted: true }
                        ],
                        item: [
                            { card: 'lantern', exerted: true },
                            { card: 'emerald chromicon', exerted: true }
                        ]
                    }
                });
            });

            it('should limit characters to 1 but allow all items to ready', function () {
                const { context } = contextRef;

                const marshmallow = context.marshmallowCrankyClimber;
                const elsaChar = context.elsaSnowQueen;
                const docChar = context.docBoldKnight;
                const lanternItem = context.lantern;
                const emeraldItem = context.emeraldChromicon;

                // Quest with Marshmallow
                context.player1.clickCard(marshmallow);
                context.player1.clickPrompt('Quest');

                // End player 1's turn - player 2's turn begins
                context.player1.passAction();

                // Player 2 should be prompted to choose 1 character at start of their turn
                expect(context.player2).toHavePrompt('Choose up to 1 character(s) to ready at the start of your turn');
                context.player2.clickCard(elsaChar);
                context.player2.clickPrompt('Done');

                // Only 1 character ready, but all items should ready
                expect(elsaChar.exerted).toBe(false);
                expect(docChar.exerted).toBe(true);
                expect(lanternItem.exerted).toBe(false);
                expect(emeraldItem.exerted).toBe(false);
            });
        });

        describe('Ready phase with inkwell cards', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            { card: 'elsa_snow queen', exerted: true }
                        ],
                        inkwell: 3
                    },
                    player2: {
                        character: ['pluto_guard dog']
                    }
                });
            });

            it('should ready play area cards normally with inkwell present', function () {
                const { context } = contextRef;

                const elsaChar = context.elsaSnowQueen;

                expect(elsaChar.exerted).toBe(true);
                expect(context.player1.inkwell.length).toBe(3);

                // Pass to next turn
                context.player1.passAction();
                context.player2.passAction();

                // Character should be ready
                expect(elsaChar.exerted).toBe(false);

                // Inkwell should still have cards
                expect(context.player1.inkwell.length).toBe(3);
            });
        });
    });
});
