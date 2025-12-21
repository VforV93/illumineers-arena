describe('Malicious, Mean, and Scary', function() {
    integration(function(contextRef) {
        describe('Malicious, Mean, and Scary\'s ability, Put 1 damage counter on each opposing character.', function() {
            describe('when opponent has one character', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['malicious, mean, and scary'],
                            deck: ['basil_practiced detective']
                        },
                        player2: {
                            character: ['elsa_snow queen']
                        }
                    });
                });

                it('should put 1 damage counter on the opposing character', function () {
                    const { context } = contextRef;

                    const initialDamage = context.elsaSnowQueen.damage;

                    // Play Malicious, Mean, and Scary
                    context.player1.clickCard(context.maliciousMeanAndScary);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Play Malicious, Mean, and Scary',
                        'Ink',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Play Malicious, Mean, and Scary');

                    // Action ability should execute immediately - verify damage was added
                    expect(context.elsaSnowQueen.damage).toBe(initialDamage + 1);
                });
            });

            describe('when opponent has multiple characters', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['malicious, mean, and scary'],
                            deck: ['basil_practiced detective']
                        },
                        player2: {
                            character: ['elsa_snow queen', 'pete_games referee', 'alice_savvy sailor', 'cursed merfolk_ursula\'s handiwork']
                        }
                    });
                });

                it('should put 1 damage counter on each opposing character', function () {
                    const { context } = contextRef;

                    const elsaInitialDamage = context.elsaSnowQueen.damage;
                    const peteInitialDamage = context.peteGamesReferee.damage;
                    const aliceInitialDamage = context.aliceSavvySailor.damage;

                    expect(context.cursedMerfolkUrsulasHandiwork).toBeInZone('character');

                    // Play Malicious, Mean, and Scary
                    context.player1.clickCard(context.maliciousMeanAndScary);
                    context.player1.clickPrompt('Play Malicious, Mean, and Scary');

                    // Action ability executes automatically - verify damage was added to all opposing characters
                    expect(context.elsaSnowQueen.damage).toBe(elsaInitialDamage + 1);
                    expect(context.peteGamesReferee.damage).toBe(peteInitialDamage + 1);
                    expect(context.aliceSavvySailor.damage).toBe(aliceInitialDamage + 1);
                    expect(context.cursedMerfolkUrsulasHandiwork).toBeInZone('discard');
                });
            });

            describe('when opponent has no characters', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['malicious, mean, and scary'],
                            deck: ['basil_practiced detective']
                        },
                        player2: {
                            character: []
                        }
                    });
                });

                it('should still allow playing the song even with no opposing characters', function () {
                    const { context } = contextRef;

                    // Play Malicious, Mean, and Scary
                    context.player1.clickCard(context.maliciousMeanAndScary);
                    context.player1.clickPrompt('Play Malicious, Mean, and Scary');

                    // Action ability executes automatically - no errors should occur even with no targets
                    // Player should be back to action phase
                    expect(context.player1).toHaveEnabledPromptButton('Pass');
                });
            });
        });
    });
});
