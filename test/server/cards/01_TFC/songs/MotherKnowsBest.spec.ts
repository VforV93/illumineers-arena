describe('Mother Knows Best', function() {
    integration(function(contextRef) {
        describe('when targeting an opponent\'s character', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['mother knows best'],
                        inkwell: 3
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should return the character to their owner\'s hand', function () {
                const { context } = contextRef;

                const initialP2HandSize = context.player2.hand.length;

                // Play Mother Knows Best
                context.player1.clickCard(context.motherKnowsBest);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Mother Knows Best',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Mother Knows Best');

                // Should be able to select the opponent's character
                expect(context.player1).toBeAbleToSelectExactly([context.docBoldKnight]);
                context.player1.clickCard(context.docBoldKnight);

                // Character should be returned to hand
                expect(context.docBoldKnight).toBeInZone('hand');
                expect(context.player2.hand.length).toBe(initialP2HandSize + 1);

                // Song should be in discard
                expect(context.motherKnowsBest).toBeInZone('discard');
            });
        });

        describe('when targeting own character', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['mother knows best'],
                        character: ['basil_practiced detective'],
                        inkwell: 3
                    },
                    player2: {
                    }
                });
            });

            it('should return own character to hand', function () {
                const { context } = contextRef;

                const initialP1HandSize = context.player1.hand.length;

                // Play Mother Knows Best
                context.player1.clickCard(context.motherKnowsBest);
                context.player1.clickPrompt('Play Mother Knows Best');

                // Should be able to select own character
                expect(context.player1).toBeAbleToSelectExactly([context.basilPracticedDetective]);
                context.player1.clickCard(context.basilPracticedDetective);

                // Character should be returned to hand
                expect(context.basilPracticedDetective).toBeInZone('hand');
                expect(context.player1.hand.length).toBe(initialP1HandSize); // -1 for song, +1 for returned character

                // Song should be in discard
                expect(context.motherKnowsBest).toBeInZone('discard');
            });
        });

        describe('when there are multiple characters in play', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['mother knows best'],
                        character: ['basil_practiced detective', 'elsa_snow queen'],
                        inkwell: 3
                    },
                    player2: {
                        character: ['doc_bold knight', 'captain hook_forceful duelist']
                    }
                });
            });

            it('should allow choosing from all characters in play', function () {
                const { context } = contextRef;

                // Play Mother Knows Best
                context.player1.clickCard(context.motherKnowsBest);
                context.player1.clickPrompt('Play Mother Knows Best');

                // Should be able to select any character
                expect(context.player1).toBeAbleToSelectExactly([
                    context.basilPracticedDetective,
                    context.elsaSnowQueen,
                    context.docBoldKnight,
                    context.captainHookForcefulDuelist
                ]);

                context.player1.clickCard(context.elsaSnowQueen);

                // Selected character should be returned to hand
                expect(context.elsaSnowQueen).toBeInZone('hand');
            });
        });

        describe('when there are no valid targets in play', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['mother knows best'],
                        inkwell: 3
                    },
                    player2: {
                    }
                });
            });

            it('should allow playing the song but have no effect', function () {
                const { context } = contextRef;

                const initialP1HandSize = context.player1.hand.length;

                // Play Mother Knows Best
                context.player1.clickCard(context.motherKnowsBest);
                context.player1.clickPrompt('Play Mother Knows Best');

                // Song should be in discard
                expect(context.motherKnowsBest).toBeInZone('discard');

                // Hand size should decrease by 1 (the song played)
                expect(context.player1.hand.length).toBe(initialP1HandSize - 1);
            });
        });

        describe('when singing with a character', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['mother knows best'],
                        character: ['elsa_snow queen'],
                        inkwell: 0
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should allow singing with a character that has cost 3 or more', function () {
                const { context } = contextRef;

                // Play Mother Knows Best by singing
                context.player1.clickCard(context.motherKnowsBest);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Mother Knows Best (Sing)',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Mother Knows Best (Sing)');

                // Should prompt to select a character to exert for singing
                expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen]);
                context.player1.clickCard(context.elsaSnowQueen);

                // Should be able to select target character
                expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen, context.docBoldKnight]);
                context.player1.clickCard(context.docBoldKnight);

                // Character should be returned to hand
                expect(context.docBoldKnight).toBeInZone('hand');

                // Singer should be exerted
                expect(context.elsaSnowQueen.exerted).toBe(true);

                // Song should be in discard
                expect(context.motherKnowsBest).toBeInZone('discard');
            });
        });

        describe('when a character with cost less than 3 tries to sing', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['mother knows best'],
                        character: ['basil_practiced detective'], // Cost 1, cannot sing cost-3 song
                        inkwell: 0 // No ink available
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should not allow playing the song', function () {
                const { context } = contextRef;

                // The song should not be playable at all (no ink and character cost too low)
                // The card should not be selectable in this case
                expect(context.player1).not.toBeAbleToSelect(context.motherKnowsBest);
            });
        });

        describe('when targeting exerted characters', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['mother knows best'],
                        inkwell: 3
                    },
                    player2: {
                        character: [{ card: 'doc_bold knight', exerted: true }]
                    }
                });
            });

            it('should be able to return exerted characters to hand', function () {
                const { context } = contextRef;

                // Play Mother Knows Best
                context.player1.clickCard(context.motherKnowsBest);
                context.player1.clickPrompt('Play Mother Knows Best');

                // Should be able to select exerted character
                expect(context.player1).toBeAbleToSelectExactly([context.docBoldKnight]);
                context.player1.clickCard(context.docBoldKnight);

                // Character should be returned to hand
                expect(context.docBoldKnight).toBeInZone('hand');
            });
        });

        describe('when targeting damaged characters', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['mother knows best'],
                        inkwell: 3
                    },
                    player2: {
                        character: [{ card: 'doc_bold knight', damage: 2 }]
                    }
                });
            });

            it('should return damaged characters to hand', function () {
                const { context } = contextRef;

                // Play Mother Knows Best
                context.player1.clickCard(context.motherKnowsBest);
                context.player1.clickPrompt('Play Mother Knows Best');

                // Should be able to select damaged character
                expect(context.player1).toBeAbleToSelectExactly([context.docBoldKnight]);
                context.player1.clickCard(context.docBoldKnight);

                // Character should be returned to hand (damage is cleared)
                expect(context.docBoldKnight).toBeInZone('hand');
            });
        });
    });
});
