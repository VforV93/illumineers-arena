describe('Under the Sea', function() {
    integration(function(contextRef) {
        describe('Under the Sea\'s ability, Put all opposing characters with 2<STRENGTH> or less on the bottom of their players\' decks in any order.', function() {
            describe('when opponent has one character with strength <= 2', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['under the sea'],
                            deck: ['basil_practiced detective']
                        },
                        player2: {
                            character: ['elsa_snow queen']
                        }
                    });
                });

                it('should move the opposing character to the bottom of their deck', function () {
                    const { context } = contextRef;

                    const initialDeckCount = context.player2.deck.length;

                    // Play Under the Sea
                    context.player1.clickCard(context.underTheSea);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Play Under the Sea',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Play Under the Sea');

                    // Action ability should execute immediately - verify character was moved to bottom of deck
                    expect(context.elsaSnowQueen).toBeInBottomOfDeck(context.player2, 1);
                    expect(context.player2.deck.length).toBe(initialDeckCount + 1);
                    expect(context.elsaSnowQueen).not.toBeInZone('character');
                });
            });

            describe('when opponent has multiple characters with strength <= 2', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['under the sea'],
                            deck: ['yzma_scary beyond all reason']
                        },
                        player2: {
                            character: ['elsa_snow queen', 'yokai_intellectual schemer', 'yzma_transformed kitten']
                        }
                    });
                });

                it('should move all opposing characters with strength <= 2 to the bottom of their deck', function () {
                    const { context } = contextRef;

                    const initialDeckCount = context.player2.deck.length;

                    // Play Under the Sea
                    context.player1.clickCard(context.underTheSea);
                    context.player1.clickPrompt('Play Under the Sea');

                    // All three characters should be moved to bottom of deck
                    expect(context.player2.deck.length).toBe(initialDeckCount + 3);
                    expect([
                        context.elsaSnowQueen,
                        context.yokaiIntellectualSchemer,
                        context.yzmaTransformedKitten
                    ]).toAllBeInBottomOfDeck(context.player2, 3);

                    expect(context.elsaSnowQueen).not.toBeInZone('character');
                    expect(context.yokaiIntellectualSchemer).not.toBeInZone('character');
                    expect(context.yzmaTransformedKitten).not.toBeInZone('character');
                });
            });

            describe('when opponent has characters with strength > 2', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['under the sea'],
                            deck: ['alice_savvy sailor']
                        },
                        player2: {
                            character: ['pete_games referee', 'yzma_scary beyond all reason']
                        }
                    });
                });

                it('should not move characters with strength > 2', function () {
                    const { context } = contextRef;

                    const initialDeckCount = context.player2.deck.length;

                    // Play Under the Sea
                    context.player1.clickCard(context.underTheSea);
                    context.player1.clickPrompt('Play Under the Sea');

                    // Characters with strength > 2 should remain in play
                    expect(context.peteGamesReferee).toBeInZone('character');
                    expect(context.yzmaScaryBeyondAllReason).toBeInZone('character');
                    expect(context.player2.deck.length).toBe(initialDeckCount);
                });
            });

            describe('when opponent has mix of characters with strength <= 2 and > 2', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['under the sea'],
                            deck: ['zipper_flying ranger']
                        },
                        player2: {
                            character: ['basil_practiced detective', 'alice_savvy sailor', 'pete_games referee', 'yzma_scary beyond all reason']
                        }
                    });
                });

                it('should only move characters with strength <= 2 to the bottom of their deck', function () {
                    const { context } = contextRef;

                    const initialDeckCount = context.player2.deck.length;

                    // Play Under the Sea
                    context.player1.clickCard(context.underTheSea);
                    context.player1.clickPrompt('Play Under the Sea');

                    // Characters with strength <= 2 should be moved to bottom of deck
                    expect(context.player2.deck.length).toBe(initialDeckCount + 2);
                    expect([
                        context.basilPracticedDetective,
                        context.aliceSavvySailor
                    ]).toAllBeInBottomOfDeck(context.player2, 2);

                    expect(context.basilPracticedDetective).not.toBeInZone('character');
                    expect(context.aliceSavvySailor).not.toBeInZone('character');

                    // Characters with strength > 2 should remain in play
                    expect(context.peteGamesReferee).toBeInZone('character');
                    expect(context.yzmaScaryBeyondAllReason).toBeInZone('character');
                });
            });

            describe('when opponent has no characters', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['under the sea'],
                            deck: ['basil_practiced detective']
                        },
                        player2: {
                            character: []
                        }
                    });
                });

                it('should still allow playing the song even with no opposing characters', function () {
                    const { context } = contextRef;

                    // Play Under the Sea
                    context.player1.clickCard(context.underTheSea);
                    context.player1.clickPrompt('Play Under the Sea');

                    // Action ability executes automatically - no errors should occur even with no targets
                    // Player should be back to action phase
                    expect(context.player1).toHaveEnabledPromptButton('Pass');
                });
            });
        });
    });
});
