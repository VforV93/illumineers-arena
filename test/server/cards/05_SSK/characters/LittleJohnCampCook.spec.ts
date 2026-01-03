describe('Little John Camp Cook', function() {
    integration(function(contextRef) {
        describe('Little John Camp Cook\'s basic functionality', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['little john_camp cook'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['basil_practiced detective']
                    }
                });
            });

            it('should be playable from hand and enter play correctly', function () {
                const { context } = contextRef;

                // Play Little John Camp Cook
                context.player1.clickCard(context.littleJohnCampCook);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Little John',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Little John');

                // Verify Little John is in play
                expect(context.littleJohnCampCook).toBeInZone('character');
                expect(context.littleJohnCampCook.exerted).toBe(false);
            });
        });

        describe('when Little John Camp Cook quests', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['little john_camp cook']
                    },
                    player2: {
                        character: ['basil_practiced detective']
                    }
                });
            });

            it('should be able to quest and gain lore', function () {
                const { context } = contextRef;

                const initialLore = context.player1.lore;

                // Quest with Little John
                context.player1.clickCard(context.littleJohnCampCook);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Quest',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Quest');

                // Verify Little John is exerted and lore was gained
                expect(context.littleJohnCampCook.exerted).toBe(true);
                expect(context.player1.lore).toBe(initialLore + 1);
            });
        });

        describe('when Little John Camp Cook is in combat', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['little john_camp cook']
                    },
                    player2: {
                        character: [{ card: 'stitch_rock star', exerted: true }]
                    }
                });
            });

            it('should be able to challenge and survive against characters with strength', function () {
                const { context } = contextRef;

                // Little John challenges Stitch (0 strength vs 5 willpower)
                context.player1.clickCard(context.littleJohnCampCook);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Challenge',
                    'Quest',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Challenge');
                expect(context.player1).toBeAbleToSelectExactly([context.stitchRockStar]);
                context.player1.clickCard(context.stitchRockStar);

                // Little John should survive (4 willpower vs 3 strength from Stitch)
                expect(context.littleJohnCampCook).toBeInZone('character');
                expect(context.littleJohnCampCook.damage).toBe(3);
                // Stitch should survive (5 willpower vs 0 strength from Little John)
                expect(context.stitchRockStar).toBeInZone('character');
                expect(context.stitchRockStar.damage).toBe(0);
            });
        });

        describe('when Little John Camp Cook is challenged', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'little john_camp cook', exerted: true }]
                    },
                    player2: {
                        character: ['elsa_queen regent']
                    }
                });
            });

            it('should be defeated by characters with equal or higher strength', function () {
                const { context } = contextRef;

                // Pass player1's turn
                context.player1.passAction();

                // Player2 uses Elsa Queen Regent to challenge Little John (4 strength vs 4 willpower)
                context.player2.clickCard(context.elsaQueenRegent);
                expect(context.player2).toHaveEnabledPromptButtons([
                    'Challenge',
                    'Quest',
                    'Cancel'
                ]);
                context.player2.clickPrompt('Challenge');
                expect(context.player2).toBeAbleToSelectExactly([context.littleJohnCampCook]);
                context.player2.clickCard(context.littleJohnCampCook);

                // Little John should be defeated (4 willpower vs 4 strength from Elsa)
                expect(context.littleJohnCampCook).toBeInZone('discard');
                // Elsa should survive (4 willpower vs 0 strength from Little John)
                expect(context.elsaQueenRegent).toBeInZone('character');
                expect(context.elsaQueenRegent.damage).toBe(0);
            });
        });
    });
});

