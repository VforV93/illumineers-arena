describe('Basil - Undercover Detective', function() {
    integration(function(contextRef) {
        describe('Basil Undercover Detective [INCAPACITATE] ability', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['basil_undercover detective'],
                        inkwell: 7
                    },
                    player2: {
                        character: ['stitch_carefree surfer']
                    }
                });
            });

            it('should return chosen opponent character to hand when played', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.basilUndercoverDetective);
                context.player1.clickPrompt('Play Basil');

                // Should be able to select the opposing character or own Basil
                expect(context.player1).toBeAbleToSelectExactly([context.stitchCarefreeSurfer, context.basilUndercoverDetective]);
                context.player1.clickCard(context.stitchCarefreeSurfer);

                // Stitch should be returned to hand
                expect(context.stitchCarefreeSurfer).toBeInZone('hand');
                expect(context.player2.hand.length).toBe(1);
            });

            it('should allow passing on the optional ability', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.basilUndercoverDetective);
                context.player1.clickPrompt('Play Basil');

                // Should be able to select targets or pass
                expect(context.player1).toBeAbleToSelectExactly([context.stitchCarefreeSurfer, context.basilUndercoverDetective]);
                context.player1.clickPrompt('Choose nothing');

                // Both characters should still be in play
                expect(context.basilUndercoverDetective).toBeInZone('character');
                expect(context.stitchCarefreeSurfer).toBeInZone('character');
                expect(context.player2.hand.length).toBe(0);
            });

            it('should allow returning own character to hand', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.basilUndercoverDetective);
                context.player1.clickPrompt('Play Basil');

                // Select Basil himself
                expect(context.player1).toBeAbleToSelectExactly([context.stitchCarefreeSurfer, context.basilUndercoverDetective]);
                context.player1.clickCard(context.basilUndercoverDetective);

                // Basil should be returned to hand
                expect(context.basilUndercoverDetective).toBeInZone('hand');
                expect(context.player1.hand.length).toBe(1);
                expect(context.stitchCarefreeSurfer).toBeInZone('character');
            });
        });

        describe('Basil Undercover Detective [INCAPACITATE] with multiple targets', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['basil_undercover detective'],
                        character: ['elsa_snow queen'],
                        inkwell: 7
                    },
                    player2: {
                        character: ['stitch_carefree surfer', 'captain hook_forceful duelist']
                    }
                });
            });

            it('should be able to select any character in play', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.basilUndercoverDetective);
                context.player1.clickPrompt('Play Basil');

                // Should be able to select any character including own
                expect(context.player1).toBeAbleToSelectExactly([
                    context.stitchCarefreeSurfer,
                    context.captainHookForcefulDuelist,
                    context.basilUndercoverDetective,
                    context.elsaSnowQueen
                ]);
                context.player1.clickCard(context.captainHookForcefulDuelist);

                // Captain Hook should be returned to hand
                expect(context.captainHookForcefulDuelist).toBeInZone('hand');
                expect(context.player2.hand.length).toBe(1);
            });
        });

        describe('Basil Undercover Detective [INTERFERE] ability', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['basil_undercover detective']
                    },
                    player2: {
                        hand: ['stitch_carefree surfer', 'elsa_snow queen', 'captain hook_forceful duelist']
                    }
                });
            });

            it('should make opponent discard a card at random when questing', function () {
                const { context } = contextRef;

                const initialHandCount = context.player2.hand.length;

                context.basilUndercoverDetective.ready();
                context.player1.clickCard(context.basilUndercoverDetective);
                context.player1.clickPrompt('Quest');

                // Opponent should have discarded a card
                expect(context.player2.hand.length).toBe(initialHandCount - 1);
                expect(context.player2.discard.length).toBe(1);
            });

            it('should trigger multiple times when questing multiple times', function () {
                const { context } = contextRef;

                const initialHandCount = context.player2.hand.length;

                // First quest
                context.basilUndercoverDetective.ready();
                context.player1.clickCard(context.basilUndercoverDetective);
                context.player1.clickPrompt('Quest');

                expect(context.player2.hand.length).toBe(initialHandCount - 1);
                expect(context.player2.discard.length).toBe(1);

                // Pass to next turn - players will draw cards
                context.player1.passAction();
                context.player2.passAction();

                // Track hand count after draw phase
                const handCountAfterDraw = context.player2.hand.length;

                // Second quest
                context.player1.clickCard(context.basilUndercoverDetective);
                context.player1.clickPrompt('Quest');

                expect(context.player2.hand.length).toBe(handCountAfterDraw - 1);
                expect(context.player2.discard.length).toBe(2);
            });
        });

        describe('Basil Undercover Detective [INTERFERE] with no opponent cards', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['basil_undercover detective']
                    },
                    player2: {
                        hand: []
                    }
                });
            });

            it('should not cause an error when opponent has no cards to discard', function () {
                const { context } = contextRef;

                context.basilUndercoverDetective.ready();
                context.player1.clickCard(context.basilUndercoverDetective);
                context.player1.clickPrompt('Quest');

                // Opponent should still have no cards
                expect(context.player2.hand.length).toBe(0);
                expect(context.player2.discard.length).toBe(0);
            });
        });

        describe('Basil Undercover Detective [INTERFERE] with one card', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['basil_undercover detective']
                    },
                    player2: {
                        hand: ['stitch_carefree surfer']
                    }
                });
            });

            it('should discard the only card in opponent\'s hand', function () {
                const { context } = contextRef;

                context.basilUndercoverDetective.ready();
                context.player1.clickCard(context.basilUndercoverDetective);
                context.player1.clickPrompt('Quest');

                // The only card should be discarded
                expect(context.player2.hand.length).toBe(0);
                expect(context.stitchCarefreeSurfer).toBeInZone('discard');
            });
        });

        describe('Basil Undercover Detective combined test', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['basil_undercover detective'],
                        inkwell: 7
                    },
                    player2: {
                        character: ['stitch_carefree surfer'],
                        hand: ['elsa_snow queen', 'captain hook_forceful duelist']
                    }
                });
            });

            it('should return character and then discard on quest in same turn', function () {
                const { context } = contextRef;

                const initialHandCount = context.player2.hand.length;

                // Play Basil and return Stitch
                context.player1.clickCard(context.basilUndercoverDetective);
                context.player1.clickPrompt('Play Basil');
                context.player1.clickCard(context.stitchCarefreeSurfer);

                expect(context.stitchCarefreeSurfer).toBeInZone('hand');
                expect(context.player2.hand.length).toBe(initialHandCount + 1);

                // Pass to next turn to ready Basil - both players will draw
                context.player1.passAction();
                context.player2.passAction();

                // Track hand count after draw
                const handCountAfterDraw = context.player2.hand.length;

                // Quest with Basil
                context.player1.clickCard(context.basilUndercoverDetective);
                context.player1.clickPrompt('Quest');

                // Opponent should have discarded a card
                expect(context.player2.hand.length).toBe(handCountAfterDraw - 1);
                expect(context.player2.discard.length).toBe(1);
            });
        });
    });
});
