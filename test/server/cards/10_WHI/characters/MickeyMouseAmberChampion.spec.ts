describe('Mickey Mouse Amber Champion', function() {
    integration(function(contextRef) {
        describe('Mickey Mouse Amber Champion\'s ability [LEADING THE WAY] Your other Amber characters get +2 willpower', function() {
            describe('when Mickey Mouse is in play with other Amber characters', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['mickey mouse_amber champion', 'wendy darling_talented sailor', 'tiana_natural talent']
                        }
                    });
                });

                it('should give other Amber characters +2 willpower', function () {
                    const { context } = contextRef;

                    // Wendy Darling Talented Sailor has base 3 willpower
                    expect(context.wendyDarlingTalentedSailor.getWillpower()).toBe(5);

                    // Tiana Natural Talent has base 4 willpower
                    expect(context.tianaNaturalTalent.getWillpower()).toBe(6);

                    // Mickey himself should not get the bonus (base 5 willpower)
                    expect(context.mickeyMouseAmberChampion.getWillpower()).toBe(5);
                });
            });

            describe('when Mickey Mouse is in play with non-Amber characters', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['mickey mouse_amber champion', 'elsa_snow queen', 'basil_practiced detective']
                        }
                    });
                });

                it('should not give non-Amber characters the willpower bonus', function () {
                    const { context } = contextRef;

                    // Elsa Snow Queen is not Amber, should have base willpower (3)
                    expect(context.elsaSnowQueen.getWillpower()).toBe(3);

                    // Basil is not Amber, should have base willpower (1)
                    expect(context.basilPracticedDetective.getWillpower()).toBe(1);
                });
            });

            describe('when another player controls Amber characters', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['mickey mouse_amber champion']
                        },
                        player2: {
                            character: ['wendy darling_talented sailor']
                        }
                    });
                });

                it('should not give opponent\'s Amber characters the bonus', function () {
                    const { context } = contextRef;

                    // Opponent's Wendy should have base willpower (3)
                    expect(context.wendyDarlingTalentedSailor.getWillpower()).toBe(3);
                });
            });
        });

        describe('Mickey Mouse Amber Champion\'s ability [FRIENDLY CHORUS] While you have 2 or more other Amber characters in play, this character gains Singer 8', function() {
            describe('when Mickey Mouse is in play with 2+ other Amber characters', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['mickey mouse_amber champion', 'wendy darling_talented sailor', 'tiana_natural talent'],
                            hand: ['dig a little deeper'],
                            inkwell: 8
                        }
                    });
                });

                it('should gain Singer 8', function () {
                    const { context } = contextRef;

                    // Mickey should have Singer 8 when there are 2+ other Amber characters
                    expect(context.mickeyMouseAmberChampion.hasSomeKeyword('singer')).toBeTrue();
                });

                it('should be able to sing songs using Singer 8', function () {
                    const { context } = contextRef;

                    // Click on the song to sing it (Dig a Little Deeper costs 5)
                    context.player1.clickCard(context.digALittleDeeper);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Play Dig a Little Deeper (Sing Together)',
                        'Cancel'
                    ]);

                    context.player1.clickPrompt('Play Dig a Little Deeper (Sing Together)');

                    // Should be able to select Mickey (Singer 8) and Tiana (Singer 6) as singers
                    // Mickey alone is enough (Singer 8 > 5), as is Tiana (Singer 6 > 5)
                    expect(context.player1).toBeAbleToSelectExactly([
                        context.mickeyMouseAmberChampion,
                        context.tianaNaturalTalent,
                        context.wendyDarlingTalentedSailor
                    ]);

                    // Select Mickey to sing
                    context.player1.clickCard(context.mickeyMouseAmberChampion);
                    context.player1.clickPrompt('Done');

                    // Song should be played
                    expect(context.digALittleDeeper).toBeInZone('discard');
                });
            });

            describe('when Mickey Mouse is in play with only 1 other Amber character', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['mickey mouse_amber champion', 'wendy darling_talented sailor']
                        }
                    });
                });

                it('should not gain Singer 8', function () {
                    const { context } = contextRef;

                    // Mickey should not have Singer when there is only 1 other Amber character
                    expect(context.mickeyMouseAmberChampion.hasSomeKeyword('singer')).toBeFalse();
                });
            });

            describe('when Mickey Mouse is in play with 2+ characters but not all Amber', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['mickey mouse_amber champion', 'wendy darling_talented sailor', 'elsa_snow queen']
                        }
                    });
                });

                it('should not gain Singer 8', function () {
                    const { context } = contextRef;

                    // Mickey should not have Singer when there is only 1 other Amber character
                    expect(context.mickeyMouseAmberChampion.hasSomeKeyword('singer')).toBeFalse();
                });
            });

            describe('when an Amber character is banished', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: [
                                'mickey mouse_amber champion',
                                'wendy darling_talented sailor',
                                { card: 'tiana_natural talent', exerted: true }
                            ]
                        },
                        player2: {
                            character: [{ card: 'maleficent_monstrous dragon', exerted: false }]
                        }
                    });
                });

                it('should lose Singer 8 when Amber characters drop below 2', function () {
                    const { context } = contextRef;

                    // Initially has Singer 8 with 2 other Amber characters
                    expect(context.mickeyMouseAmberChampion.hasSomeKeyword('singer')).toBeTrue();

                    // Pass to player 2
                    context.player1.passAction();

                    // Player 2 challenges and banishes Tiana
                    // Maleficent has 7 strength, Tiana has 4 base + 2 from Mickey = 6 willpower
                    context.player2.clickCard(context.maleficentMonstrousDragon);
                    expect(context.player2).toHaveEnabledPromptButtons(['Challenge', 'Quest']);
                    context.player2.clickPrompt('Challenge');
                    context.player2.clickCard(context.tianaNaturalTalent);

                    // Tiana should be banished (6 willpower vs 7 strength)
                    expect(context.tianaNaturalTalent).toBeInZone('discard');

                    // Maleficent should survive (5 willpower vs 2 strength from Tiana)
                    expect(context.maleficentMonstrousDragon).toBeInZone('character');
                    expect(context.maleficentMonstrousDragon.damage).toBe(2);

                    // Mickey should lose Singer 8 since only 1 other Amber character remains
                    expect(context.mickeyMouseAmberChampion.hasSomeKeyword('singer')).toBeFalse();
                });
            });
        });

        describe('Mickey Mouse Amber Champion with both abilities working together', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'mickey mouse_amber champion',
                            'wendy darling_talented sailor',
                            { card: 'winnie the pooh_hunny pirate', exerted: true }
                        ]
                    },
                    player2: {
                        character: [{ card: 'basil_practiced detective', exerted: false }]
                    }
                });
            });

            it('should have both abilities active when requirements are met', function () {
                const { context } = contextRef;

                // Mickey has Singer 8 (2+ other Amber characters)
                expect(context.mickeyMouseAmberChampion.hasSomeKeyword('singer')).toBeTrue();

                // Other Amber characters get +2 willpower
                // Wendy has 3 base willpower + 2 = 5
                expect(context.wendyDarlingTalentedSailor.getWillpower()).toBe(5);

                // Winnie the Pooh has 2 base willpower + 2 = 4
                expect(context.winnieThePoohHunnyPirate.getWillpower()).toBe(4);
            });
        });
    });
});

