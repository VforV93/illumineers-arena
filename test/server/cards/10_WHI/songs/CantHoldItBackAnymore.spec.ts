describe('Can\'t Hold It Back Anymore', function() {
    integration(function(contextRef) {
        describe('Can\'t Hold It Back Anymore\'s ability, Exert chosen opposing character. Move all damage counters from all other characters to that character.', function() {
            describe('when there are damaged characters on both sides', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['can\'t hold it back anymore'],
                            character: [
                                { card: 'daisy duck_donald\'s date', damage: 1 }
                            ],
                            inkwell: 4
                        },
                        player2: {
                            character: [
                                'stitch_rock star',
                                { card: 'doc_bold knight', damage: 2 }
                            ]
                        }
                    });
                });

                it('should exert the chosen opposing character and move all damage from all other characters to it', function () {
                    const { context } = contextRef;

                    const initialDamageTotal = context.docBoldKnight.damage + context.daisyDuckDonaldsDate.damage;

                    // Play Can't Hold It Back Anymore
                    context.player1.clickCard(context.cantHoldItBackAnymore);
                    context.player1.clickPrompt('Play Can\'t Hold It Back Anymore');

                    // Should be able to select an opposing character
                    expect(context.player1).toBeAbleToSelectExactly([context.stitchRockStar, context.docBoldKnight]);
                    context.player1.clickCard(context.stitchRockStar);

                    // Stitch should be exerted
                    expect(context.stitchRockStar.exerted).toBe(true);

                    // Stitch should have all damage from other characters
                    expect(context.stitchRockStar.damage).toBe(initialDamageTotal);

                    // Other characters should have no damage
                    expect(context.docBoldKnight.damage).toBe(0);
                    expect(context.daisyDuckDonaldsDate.damage).toBe(0);

                    // Song should be in discard
                    expect(context.cantHoldItBackAnymore).toBeInZone('discard');
                });
            });

            describe('when targeting an already damaged character', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['can\'t hold it back anymore'],
                            character: [
                                { card: 'daisy duck_donald\'s date', damage: 1 }
                            ],
                            inkwell: 4
                        },
                        player2: {
                            character: [
                                { card: 'stitch_rock star', damage: 2 }
                            ]
                        }
                    });
                });

                it('should keep the target\'s damage and add moved damage from other characters', function () {
                    const { context } = contextRef;

                    const initialStitchDamage = context.stitchRockStar.damage;
                    const initialDaisyDamage = context.daisyDuckDonaldsDate.damage;

                    // Play Can't Hold It Back Anymore
                    context.player1.clickCard(context.cantHoldItBackAnymore);
                    context.player1.clickPrompt('Play Can\'t Hold It Back Anymore');

                    context.player1.clickCard(context.stitchRockStar);

                    // Stitch should have his original damage plus Daisy's damage
                    expect(context.stitchRockStar.damage).toBe(initialStitchDamage + initialDaisyDamage);
                    expect(context.daisyDuckDonaldsDate.damage).toBe(0);
                });
            });

            describe('when there are no damaged characters', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['can\'t hold it back anymore'],
                            character: ['basil_practiced detective'],
                            inkwell: 4
                        },
                        player2: {
                            character: ['elsa_snow queen', 'doc_bold knight']
                        }
                    });
                });

                it('should still exert the chosen opposing character but not move any damage', function () {
                    const { context } = contextRef;

                    expect(context.elsaSnowQueen.exerted).toBe(false);
                    expect(context.elsaSnowQueen.damage).toBe(0);

                    // Play Can't Hold It Back Anymore
                    context.player1.clickCard(context.cantHoldItBackAnymore);
                    context.player1.clickPrompt('Play Can\'t Hold It Back Anymore');

                    // Select Elsa
                    context.player1.clickCard(context.elsaSnowQueen);

                    // Elsa should be exerted
                    expect(context.elsaSnowQueen.exerted).toBe(true);
                    // No damage should be added since no characters have damage
                    expect(context.elsaSnowQueen.damage).toBe(0);
                    expect(context.docBoldKnight.damage).toBe(0);
                    expect(context.basilPracticedDetective.damage).toBe(0);
                });
            });

            describe('when the target is the only damaged character', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['can\'t hold it back anymore'],
                            character: ['basil_practiced detective'],
                            inkwell: 4
                        },
                        player2: {
                            character: [
                                { card: 'elsa_snow queen', damage: 2 }
                            ]
                        }
                    });
                });

                it('should exert the target but not move any damage (since it\'s the only damaged character)', function () {
                    const { context } = contextRef;

                    expect(context.elsaSnowQueen.damage).toBe(2);
                    expect(context.elsaSnowQueen.exerted).toBe(false);

                    // Play Can't Hold It Back Anymore
                    context.player1.clickCard(context.cantHoldItBackAnymore);
                    context.player1.clickPrompt('Play Can\'t Hold It Back Anymore');

                    context.player1.clickCard(context.elsaSnowQueen);

                    // Elsa should be exerted with same damage (no other characters to move damage from)
                    expect(context.elsaSnowQueen.exerted).toBe(true);
                    expect(context.elsaSnowQueen.damage).toBe(2);
                });
            });

            describe('when there are multiple damaged characters and target is selected', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['can\'t hold it back anymore'],
                            character: [
                                { card: 'daisy duck_donald\'s date', damage: 1 },
                                { card: 'doc_bold knight', damage: 1 }
                            ],
                            inkwell: 4
                        },
                        player2: {
                            character: [
                                'stitch_rock star',
                                { card: 'elsa_snow queen', damage: 1 }
                            ]
                        }
                    });
                });

                it('should move all damage from all characters except the target', function () {
                    const { context } = contextRef;

                    const totalDamageFromOthers = context.daisyDuckDonaldsDate.damage + context.docBoldKnight.damage + context.elsaSnowQueen.damage;

                    // Play Can't Hold It Back Anymore
                    context.player1.clickCard(context.cantHoldItBackAnymore);
                    context.player1.clickPrompt('Play Can\'t Hold It Back Anymore');

                    // Select Stitch (who has no damage initially and high willpower)
                    context.player1.clickCard(context.stitchRockStar);

                    // Stitch should be exerted and have all damage from other characters
                    expect(context.stitchRockStar.exerted).toBe(true);
                    expect(context.stitchRockStar.damage).toBe(totalDamageFromOthers);
                    expect(context.daisyDuckDonaldsDate.damage).toBe(0);
                    expect(context.docBoldKnight.damage).toBe(0);
                    expect(context.elsaSnowQueen.damage).toBe(0);
                });
            });

            describe('when opponent has no characters', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['can\'t hold it back anymore'],
                            character: [{ card: 'daisy duck_donald\'s date', damage: 2 }],
                            inkwell: 4
                        },
                        player2: {
                            character: []
                        }
                    });
                });

                it('should allow playing but have no effect since there are no valid targets', function () {
                    const { context } = contextRef;

                    // Play Can't Hold It Back Anymore
                    context.player1.clickCard(context.cantHoldItBackAnymore);
                    context.player1.clickPrompt('Play Can\'t Hold It Back Anymore');

                    // Song should be in discard
                    expect(context.cantHoldItBackAnymore).toBeInZone('discard');

                    // Daisy should still have damage (no target to exert or move damage to)
                    expect(context.daisyDuckDonaldsDate.damage).toBe(2);
                });
            });

            describe('when the song would defeat the target character', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['can\'t hold it back anymore'],
                            character: [{ card: 'doc_bold knight', damage: 2 }],
                            inkwell: 4
                        },
                        player2: {
                            character: [
                                { card: 'pete_games referee', damage: 2 } // 3 willpower
                            ]
                        }
                    });
                });

                it('should banish the target if the moved damage defeats it', function () {
                    const { context } = contextRef;

                    // Pete has 3 willpower, starts with 2 damage
                    // Doc has 2 damage to move
                    // Total: 2 + 2 = 4 damage > 3 willpower = defeated

                    // Play Can't Hold It Back Anymore
                    context.player1.clickCard(context.cantHoldItBackAnymore);
                    context.player1.clickPrompt('Play Can\'t Hold It Back Anymore');

                    context.player1.clickCard(context.peteGamesReferee);

                    // Pete should be banished due to total damage exceeding willpower
                    expect(context.peteGamesReferee).toBeInZone('discard');
                    expect(context.docBoldKnight.damage).toBe(0);
                });
            });
        });
    });
});

