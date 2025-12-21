describe('Prince Phillip Vanquisher of Foes', function() {
    integration(function(contextRef) {
        describe('Prince Phillip Vanquisher of Foes\'s ability, [SWIFT AND SURE] When you play this character, banish all opposing damaged characters.', function() {
            describe('when opponent has one damaged character', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['prince phillip_vanquisher of foes'],
                            deck: ['basil_practiced detective']
                        },
                        player2: {
                            character: [
                                {
                                    card: 'elsa_snow queen',
                                    damage: 1
                                }
                            ]
                        }
                    });
                });

                it('should banish the opposing damaged character', function () {
                    const { context } = contextRef;

                    // Verify Elsa starts in play with damage
                    expect(context.elsaSnowQueen).toBeInZone('character');
                    expect(context.elsaSnowQueen.damage).toBeGreaterThan(0);

                    // Play Prince Phillip Vanquisher of Foes
                    context.player1.clickCard(context.princePhillipVanquisherOfFoes);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Play Prince Phillip',
                        'Ink',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Play Prince Phillip');

                    // When played ability should execute immediately - verify damaged character was banished
                    expect(context.elsaSnowQueen).toBeInZone('discard');
                    expect(context.princePhillipVanquisherOfFoes).toBeInZone('character');
                });
            });

            describe('when opponent has multiple damaged characters', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['prince phillip_vanquisher of foes'],
                            deck: ['basil_practiced detective']
                        },
                        player2: {
                            character: [
                                {
                                    card: 'elsa_snow queen',
                                    damage: 2
                                },
                                {
                                    card: 'pete_games referee',
                                    damage: 1
                                },
                                {
                                    card: 'alice_savvy sailor',
                                    damage: 1
                                }
                            ]
                        }
                    });
                });

                it('should banish all opposing damaged characters', function () {
                    const { context } = contextRef;

                    // Verify all characters start in play with damage
                    expect(context.elsaSnowQueen).toBeInZone('character');
                    expect(context.peteGamesReferee).toBeInZone('character');
                    expect(context.aliceSavvySailor).toBeInZone('character');
                    expect(context.elsaSnowQueen.damage).toBeGreaterThan(0);
                    expect(context.peteGamesReferee.damage).toBeGreaterThan(0);
                    expect(context.aliceSavvySailor.damage).toBeGreaterThan(0);

                    // Play Prince Phillip Vanquisher of Foes
                    context.player1.clickCard(context.princePhillipVanquisherOfFoes);
                    context.player1.clickPrompt('Play Prince Phillip');

                    // When played ability executes automatically - verify all damaged characters were banished
                    expect(context.elsaSnowQueen).toBeInZone('discard');
                    expect(context.peteGamesReferee).toBeInZone('discard');
                    expect(context.aliceSavvySailor).toBeInZone('discard');
                    expect(context.princePhillipVanquisherOfFoes).toBeInZone('character');
                });
            });

            describe('when opponent has mix of damaged and undamaged characters', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['prince phillip_vanquisher of foes'],
                            deck: ['basil_practiced detective']
                        },
                        player2: {
                            character: [
                                {
                                    card: 'elsa_snow queen',
                                    damage: 1
                                },
                                'pete_games referee',
                                {
                                    card: 'alice_savvy sailor',
                                    damage: 2
                                },
                                'doc_bold knight'
                            ]
                        }
                    });
                });

                it('should only banish damaged characters, leaving undamaged ones in play', function () {
                    const { context } = contextRef;

                    // Verify initial state
                    expect(context.elsaSnowQueen).toBeInZone('character');
                    expect(context.peteGamesReferee).toBeInZone('character');
                    expect(context.aliceSavvySailor).toBeInZone('character');
                    expect(context.docBoldKnight).toBeInZone('character');
                    expect(context.elsaSnowQueen.damage).toBeGreaterThan(0);
                    expect(context.aliceSavvySailor.damage).toBeGreaterThan(0);
                    expect(context.peteGamesReferee.damage).toBe(0);
                    expect(context.docBoldKnight.damage).toBe(0);

                    // Play Prince Phillip Vanquisher of Foes
                    context.player1.clickCard(context.princePhillipVanquisherOfFoes);
                    context.player1.clickPrompt('Play Prince Phillip');

                    // Only damaged characters should be banished
                    expect(context.elsaSnowQueen).toBeInZone('discard');
                    expect(context.aliceSavvySailor).toBeInZone('discard');

                    // Undamaged characters should remain in play
                    expect(context.peteGamesReferee).toBeInZone('character');
                    expect(context.docBoldKnight).toBeInZone('character');
                    expect(context.princePhillipVanquisherOfFoes).toBeInZone('character');
                });
            });

            describe('when opponent has no damaged characters', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['prince phillip_vanquisher of foes'],
                            deck: ['basil_practiced detective']
                        },
                        player2: {
                            character: ['elsa_snow queen', 'pete_games referee']
                        }
                    });
                });

                it('should not banish any characters when none are damaged', function () {
                    const { context } = contextRef;

                    // Verify characters start in play without damage
                    expect(context.elsaSnowQueen).toBeInZone('character');
                    expect(context.peteGamesReferee).toBeInZone('character');
                    expect(context.elsaSnowQueen.damage).toBe(0);
                    expect(context.peteGamesReferee.damage).toBe(0);

                    // Play Prince Phillip Vanquisher of Foes
                    context.player1.clickCard(context.princePhillipVanquisherOfFoes);
                    context.player1.clickPrompt('Play Prince Phillip');

                    // No characters should be banished since none have damage
                    expect(context.elsaSnowQueen).toBeInZone('character');
                    expect(context.peteGamesReferee).toBeInZone('character');
                    expect(context.princePhillipVanquisherOfFoes).toBeInZone('character');
                });
            });

            describe('when opponent has no characters', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['prince phillip_vanquisher of foes'],
                            deck: ['basil_practiced detective']
                        },
                        player2: {
                            character: []
                        }
                    });
                });

                it('should still allow playing the character even with no opposing characters', function () {
                    const { context } = contextRef;

                    // Play Prince Phillip Vanquisher of Foes
                    context.player1.clickCard(context.princePhillipVanquisherOfFoes);
                    context.player1.clickPrompt('Play Prince Phillip');

                    // When played ability executes automatically - no errors should occur even with no targets
                    // Player should be back to action phase
                    expect(context.princePhillipVanquisherOfFoes).toBeInZone('character');
                    expect(context.player1).toHaveEnabledPromptButton('Pass');
                });
            });

            describe('when player has damaged characters', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['prince phillip_vanquisher of foes'],
                            character: [
                                {
                                    card: 'elsa_snow queen',
                                    damage: 2
                                }
                            ],
                            deck: ['basil_practiced detective']
                        },
                        player2: {
                            character: [
                                {
                                    card: 'pete_games referee',
                                    damage: 1
                                }
                            ]
                        }
                    });
                });

                it('should only banish opposing damaged characters, not your own', function () {
                    const { context } = contextRef;

                    // Verify initial state
                    expect(context.elsaSnowQueen).toBeInZone('character');
                    expect(context.peteGamesReferee).toBeInZone('character');
                    expect(context.elsaSnowQueen.damage).toBeGreaterThan(0);
                    expect(context.peteGamesReferee.damage).toBeGreaterThan(0);

                    // Play Prince Phillip Vanquisher of Foes
                    context.player1.clickCard(context.princePhillipVanquisherOfFoes);
                    context.player1.clickPrompt('Play Prince Phillip');

                    // Only opposing damaged character should be banished
                    expect(context.peteGamesReferee).toBeInZone('discard');

                    // Player's own damaged character should remain in play
                    expect(context.elsaSnowQueen).toBeInZone('character');
                    expect(context.princePhillipVanquisherOfFoes).toBeInZone('character');
                });
            });
        });
    });
});
