describe('Jafar Tyrannical Hypnotist', function() {
    integration(function(contextRef) {
        describe('Jafar\'s [INTIMIDATING GAZE] ability - Opposing characters with cost 4 or less can\'t challenge', function() {
            describe('when opposing character has cost 4 or less', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: [
                                'jafar_tyrannical hypnotist',
                                { card: 'elsa_snow queen', exerted: true }
                            ]
                        },
                        player2: {
                            character: [
                                'wasabi_methodical engineer',  // Cost 4
                                'doc_bold knight'  // Cost 2
                            ]
                        }
                    });
                });

                it('should prevent opposing character with cost 4 from challenging', function () {
                    const { context } = contextRef;

                    // Pass to player2's turn
                    context.player1.passAction();

                    // Wasabi (cost 4) should not be able to challenge
                    context.player2.clickCard(context.wasabiMethodicalEngineer);
                    expect(context.player2).not.toHaveEnabledPromptButtons([
                        'Challenge'
                    ]);
                    expect(context.player2).toHaveEnabledPromptButtons([
                        'Quest',
                        'Cancel'
                    ]);
                    context.player2.clickPrompt('Cancel');
                });

                it('should prevent opposing character with cost 2 from challenging', function () {
                    const { context } = contextRef;

                    // Pass to player2's turn
                    context.player1.passAction();

                    // Doc Bold Knight (cost 2) should not be able to challenge
                    context.player2.clickCard(context.docBoldKnight);
                    expect(context.player2).not.toHaveEnabledPromptButtons([
                        'Challenge'
                    ]);
                    expect(context.player2).toHaveEnabledPromptButtons([
                        'Quest',
                        'Cancel'
                    ]);
                });
            });

            describe('when opposing character has cost 5 or more', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: [
                                { card: 'jafar_tyrannical hypnotist', exerted: true },
                                'elsa_snow queen'
                            ]
                        },
                        player2: {
                            character: [
                                'wasabi_always prepared'  // Cost 5
                            ]
                        }
                    });
                });

                it('should allow opposing character with cost 5 or more to challenge', function () {
                    const { context } = contextRef;

                    // Pass to player2's turn
                    context.player1.passAction();

                    // Wasabi (cost 5) should be able to challenge
                    context.player2.clickCard(context.wasabiAlwaysPrepared);
                    expect(context.player2).toHaveEnabledPromptButtons([
                        'Challenge',
                        'Quest',
                        'Cancel'
                    ]);
                    context.player2.clickPrompt('Challenge');
                    expect(context.player2).toBeAbleToSelectExactly([context.jafarTyrannicalHypnotist]);
                    context.player2.clickCard(context.jafarTyrannicalHypnotist);

                    // Challenge should resolve (Wasabi 3 strength vs Jafar 0 strength, 7 willpower)
                    // Jafar takes 3 damage but survives, Wasabi takes 0 damage
                    expect(context.wasabiAlwaysPrepared).toBeInZone('character');
                    expect(context.wasabiAlwaysPrepared.damage).toBe(0);
                    expect(context.jafarTyrannicalHypnotist.damage).toBe(3);
                });
            });

            describe('when friendly character has cost 4 or less', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: [
                                'jafar_tyrannical hypnotist',
                                'basil_practiced detective'  // Cost 1, same team as Jafar
                            ]
                        },
                        player2: {
                            character: [
                                { card: 'elsa_snow queen', exerted: true }
                            ]
                        }
                    });
                });

                it('should not prevent friendly characters from challenging', function () {
                    const { context } = contextRef;

                    // Basil (cost 1, on same team) should be able to challenge
                    context.player1.clickCard(context.basilPracticedDetective);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Challenge',
                        'Quest',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Challenge');
                    expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen]);
                    context.player1.clickCard(context.elsaSnowQueen);

                    // Challenge should succeed (Basil 2 strength vs Elsa 3 willpower - Basil banished, Elsa takes 2 damage)
                    expect(context.basilPracticedDetective).toBeInZone('discard');
                    expect(context.elsaSnowQueen.damage).toBe(2);
                });
            });
        });
    });
});

