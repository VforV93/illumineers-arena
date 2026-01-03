describe('Lady Elegant Spaniel', function() {
    integration(function(contextRef) {
        describe('Lady Elegant Spaniel\'s ability [A DOG\'S LIFE] While you have a character named Tramp in play, this character gets +1 <LORE>.', function() {
            describe('when her controller has Tramp in play', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['lady_elegant spaniel', 'tramp_enterprising dog']
                        },
                        player2: {
                            character: ['doc_bold knight']
                        }
                    });
                });

                it('grants +1 lore and quests for 2 while Tramp is controlled', function () {
                    const { context } = contextRef;

                    expect(context.ladyElegantSpaniel.getQuestValue()).toBe(2);
                    expect(context.player1.lore).toBe(0);

                    context.player1.clickCard(context.ladyElegantSpaniel);
                    expect(context.player1).toHaveExactPromptButtons([
                        'Quest',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Quest');

                    expect(context.player1.lore).toBe(2);
                    expect(context.ladyElegantSpaniel.exerted).toBe(true);
                });
            });

            describe('when only the opponent controls Tramp', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['lady_elegant spaniel']
                        },
                        player2: {
                            character: ['tramp_enterprising dog']
                        }
                    });
                });

                it('does not gain extra lore from an opposing Tramp', function () {
                    const { context } = contextRef;

                    expect(context.ladyElegantSpaniel.getQuestValue()).toBe(1);

                    context.player1.clickCard(context.ladyElegantSpaniel);
                    expect(context.player1).toHaveExactPromptButtons([
                        'Quest',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Quest');

                    expect(context.player1.lore).toBe(1);
                });
            });

            describe('when Tramp enters play later', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['lady_elegant spaniel'],
                            hand: ['tramp_enterprising dog'],
                            inkwell: ['elsa_snow queen', 'doc_bold knight']
                        },
                        player2: {
                            character: ['pete_games referee']
                        }
                    });
                });

                it('gains +1 lore after playing Tramp', function () {
                    const { context } = contextRef;

                    const baseLore = context.ladyElegantSpaniel.getQuestValue();
                    expect(baseLore).toBe(1);

                    context.player1.clickCard(context.trampEnterprisingDog);
                    expect(context.player1).toHaveExactPromptButtons([
                        'Play Tramp',
                        'Ink',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Play Tramp');

                    expect(context.player1).toHavePrompt('[NO TIME FOR WISECRACKS] When you play this character, chosen character of yours gets +1 <STRENGTH> this turn for each other character you have in play.');
                    context.player1.clickCard(context.ladyElegantSpaniel);

                    expect(context.ladyElegantSpaniel.getQuestValue()).toBe(baseLore + 1);
                });
            });

            describe('when Tramp leaves play', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['lady_elegant spaniel', 'tramp_enterprising dog']
                        },
                        player2: {
                            character: [{ card: 'pete_games referee', exerted: true }]
                        }
                    });
                });

                it('returns to base lore after Tramp is banished', function () {
                    const { context } = contextRef;

                    // With Tramp in play, Lady should have +1 lore
                    expect(context.ladyElegantSpaniel.getQuestValue()).toBe(2);

                    // Tramp challenges Pete and gets banished
                    context.player1.clickCard(context.trampEnterprisingDog);
                    expect(context.player1).toHaveExactPromptButtons([
                        'Challenge',
                        'Quest',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Challenge');
                    expect(context.player1).toBeAbleToSelectExactly([context.peteGamesReferee]);
                    context.player1.clickCard(context.peteGamesReferee);

                    expect(context.trampEnterprisingDog).toBeInZone('discard');

                    // Lady should lose the bonus and revert to base lore
                    expect(context.ladyElegantSpaniel.getQuestValue()).toBe(1);
                });
            });
        });
    });
});
