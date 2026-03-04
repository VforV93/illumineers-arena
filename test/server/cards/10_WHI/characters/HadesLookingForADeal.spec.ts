describe('Hades Looking For A Deal', function() {
    integration(function(contextRef) {
        describe('Hades Looking For A Deal\'s ability [WHAT D\'YA SAY?] when choosing an opposing character and opponent keeps it', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['hades_looking for a deal'],
                        inkwell: 7
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should allow drawing 2 cards if opponent declines to put their character on bottom of deck', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;
                expect(context.docBoldKnight).toBeInZone('character');

                // Play Hades
                context.player1.clickCard(context.hadesLookingForADeal);
                context.player1.clickPrompt('Play Hades');

                // Should prompt to choose an opposing character
                expect(context.player1).toBeAbleToSelectExactly([context.docBoldKnight]);
                context.player1.clickCard(context.docBoldKnight);

                // Opponent should be asked if they want to put their character on bottom of deck
                expect(context.player2).toHaveEnabledPromptButtons(['Trigger', 'Pass']);

                // Opponent declines
                context.player2.clickPrompt('Pass');

                // Player 1 should draw 2 cards
                expect(context.player1.hand.length).toBe(initialHandSize + 2 - 1); // -1 for playing Hades, +2 for draw
                expect(context.docBoldKnight).toBeInZone('character');
                expect(context.hadesLookingForADeal).toBeInZone('character');
            });
        });

        describe('Hades Looking For A Deal\'s ability [WHAT D\'YA SAY?] when choosing an opposing character and opponent puts it on bottom', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['hades_looking for a deal'],
                        inkwell: 7
                    },
                    player2: {
                        character: ['ariel_adventurous collector']
                    }
                });
            });

            it('should not draw cards if opponent puts their character on bottom of deck', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;
                const initialDeckSize = context.player2.deck.length;
                expect(context.arielAdventurousCollector).toBeInZone('character');

                // Play Hades
                context.player1.clickCard(context.hadesLookingForADeal);
                context.player1.clickPrompt('Play Hades');

                // Should prompt to choose an opposing character
                expect(context.player1).toBeAbleToSelectExactly([context.arielAdventurousCollector]);
                context.player1.clickCard(context.arielAdventurousCollector);

                // Opponent should be asked if they want to put their character on bottom of deck
                expect(context.player2).toHaveEnabledPromptButtons(['Trigger', 'Pass']);

                // Opponent accepts
                context.player2.clickPrompt('Trigger');

                // Player 1 should NOT draw 2 cards
                expect(context.player1.hand.length).toBe(initialHandSize - 1); // -1 for playing Hades
                expect(context.arielAdventurousCollector).toBeInZone('deck');
                expect(context.player2.deck.length).toBe(initialDeckSize + 1);
                expect(context.hadesLookingForADeal).toBeInZone('character');
            });
        });

        describe('Hades Looking For A Deal\'s ability [WHAT D\'YA SAY?] when declining to choose a character', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['hades_looking for a deal'],
                        inkwell: 7
                    },
                    player2: {
                        character: ['stitch_rock star']
                    }
                });
            });

            it('should allow declining the optional ability', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;
                expect(context.stitchRockStar).toBeInZone('character');

                // Play Hades
                context.player1.clickCard(context.hadesLookingForADeal);
                context.player1.clickPrompt('Play Hades');

                // Should have option to choose or pass
                expect(context.player1).toHaveEnabledPromptButtons(['Choose nothing']);
                expect(context.player1).toBeAbleToSelectExactly([context.stitchRockStar]);

                // Decline by passing
                context.player1.clickPrompt('Choose nothing');

                // No one should draw, opponent should not be prompted
                expect(context.player1.hand.length).toBe(initialHandSize - 1); // -1 for playing Hades
                expect(context.stitchRockStar).toBeInZone('character');
                expect(context.hadesLookingForADeal).toBeInZone('character');
            });
        });

        describe('Hades Looking For A Deal\'s ability [WHAT D\'YA SAY?] with multiple opposing characters', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['hades_looking for a deal'],
                        inkwell: 7
                    },
                    player2: {
                        character: ['elsa_snow queen', 'mickey mouse_brave little prince', 'pluto_guard dog']
                    }
                });
            });

            it('should allow choosing which opposing character to target', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                // Play Hades
                context.player1.clickCard(context.hadesLookingForADeal);
                context.player1.clickPrompt('Play Hades');

                // Should be able to select any opposing character
                expect(context.player1).toBeAbleToSelectExactly([
                    context.elsaSnowQueen,
                    context.mickeyMouseBraveLittlePrince,
                    context.plutoGuardDog
                ]);

                // Choose Mickey Mouse
                context.player1.clickCard(context.mickeyMouseBraveLittlePrince);

                // Opponent should be asked about Mickey Mouse specifically
                expect(context.player2).toHaveEnabledPromptButtons(['Trigger', 'Pass']);

                // Opponent declines
                context.player2.clickPrompt('Pass');

                // Player 1 should draw 2 cards
                expect(context.player1.hand.length).toBe(initialHandSize + 2 - 1);
                expect(context.mickeyMouseBraveLittlePrince).toBeInZone('character');
                expect(context.elsaSnowQueen).toBeInZone('character');
                expect(context.plutoGuardDog).toBeInZone('character');
            });
        });

        describe('Hades Looking For A Deal\'s ability [WHAT D\'YA SAY?] with no opposing characters', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['hades_looking for a deal'],
                        inkwell: 7
                    },
                    player2: {
                        character: []
                    }
                });
            });

            it('should not prompt to choose a character when there are no opposing characters', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                // Play Hades
                context.player1.clickCard(context.hadesLookingForADeal);
                context.player1.clickPrompt('Play Hades');

                // Should not prompt to select anything
                expect(context.hadesLookingForADeal).toBeInZone('character');
                expect(context.player1.hand.length).toBe(initialHandSize - 1); // -1 for playing Hades
            });
        });

        describe('Hades Looking For A Deal\'s ability [WHAT D\'YA SAY?] with opposing character having Ward', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['hades_looking for a deal'],
                        inkwell: 7
                    },
                    player2: {
                        character: ['alice_savvy sailor']
                    }
                });
            });

            it('should not be able to target characters with Ward', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;
                expect(context.aliceSavvySailor).toBeInZone('character');
                expect(context.aliceSavvySailor.hasSomeKeyword('ward')).toBeTrue();

                // Play Hades
                context.player1.clickCard(context.hadesLookingForADeal);
                context.player1.clickPrompt('Play Hades');

                // Should not be able to select any opposing character
                expect(context.player1).toBeAbleToSelectNoneOf([context.aliceSavvySailor]);

                // Ward should prevent targeting, so the ability doesn't trigger
                expect(context.hadesLookingForADeal).toBeInZone('character');
                expect(context.aliceSavvySailor).toBeInZone('character');
                expect(context.player1.hand.length).toBe(initialHandSize - 1); // -1 for playing Hades
            });
        });

        describe('Hades Looking For A Deal\'s ability [WHAT D\'YA SAY?] with both players at different hand states', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['hades_looking for a deal'],
                        deck: ['basil_practiced detective', 'stitch_rock star'],
                        inkwell: 7
                    },
                    player2: {
                        character: ['mulan_imperial soldier'],
                        hand: ['elsa_snow queen', 'aurora_dreaming guardian']
                    }
                });
            });

            it('should draw exactly 2 cards for player 1 when opponent declines', function () {
                const { context } = contextRef;

                const initialP1HandSize = context.player1.hand.length;
                const initialP2HandSize = context.player2.hand.length;

                // Play Hades
                context.player1.clickCard(context.hadesLookingForADeal);
                context.player1.clickPrompt('Play Hades');
                context.player1.clickCard(context.mulanImperialSoldier);

                // Opponent declines
                context.player2.clickPrompt('Pass');

                // Only player 1 should draw 2 cards
                expect(context.player1.hand.length).toBe(initialP1HandSize + 2 - 1); // -1 for Hades, +2 for draw
                expect(context.player2.hand.length).toBe(initialP2HandSize); // unchanged
                expect(context.mulanImperialSoldier).toBeInZone('character');
            });
        });
    });
});

