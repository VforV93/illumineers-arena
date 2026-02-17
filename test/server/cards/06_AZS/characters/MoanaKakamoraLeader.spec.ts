describe('Moana - Kakamora Leader', function() {
    integration(function(contextRef) {
        describe('[GATHERING FORCES] When you play this character, you may move any number of your characters to the same location for free. If you do, gain 1 lore for each character you moved.', function() {
            describe('play her and move only her to a location (location already in play)', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['moana_kakamora leader'],
                            character: [],
                            location: ['zootopia_police headquarters'],
                            deck: ['elsa_snow queen', 'doc_bold knight'],
                            inkwell: 8
                        },
                        player2: {
                            character: ['pluto_guard dog']
                        }
                    });
                });

                it('should allow playing Moana and moving only her to the location', function () {
                    const { context } = contextRef;

                    expect(context.zootopiaPoliceHeadquarters.charactersIn.length).toBe(0);

                    context.player1.clickCard(context.moanaKakamoraLeader);
                    context.player1.clickPrompt('Play Moana');

                    expect(context.moanaKakamoraLeader).toBeInZone('character');

                    // Trigger ability: select only Moana to move
                    expect(context.player1).toBeAbleToSelectExactly([context.moanaKakamoraLeader]);
                    context.player1.clickCard(context.moanaKakamoraLeader);
                    context.player1.clickPrompt('Done');

                    // Choose location
                    expect(context.player1).toBeAbleToSelectExactly([context.zootopiaPoliceHeadquarters]);
                    context.player1.clickCard(context.zootopiaPoliceHeadquarters);

                    expect(context.zootopiaPoliceHeadquarters.charactersIn).toContain(context.moanaKakamoraLeader);
                });
            });

            describe('play her and move only another character to a location (location already in play)', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['moana_kakamora leader'],
                            character: ['doc_bold knight', 'pete_games referee'],
                            location: ['zootopia_police headquarters'],
                            deck: ['elsa_snow queen', 'basil_practiced detective'],
                            inkwell: 8
                        },
                        player2: {
                            character: ['pluto_guard dog']
                        }
                    });
                });

                it('should allow playing Moana and moving only another character to the location', function () {
                    const { context } = contextRef;

                    const doc = context.docBoldKnight;
                    expect(context.zootopiaPoliceHeadquarters.charactersIn.length).toBe(0);

                    context.player1.clickCard(context.moanaKakamoraLeader);
                    context.player1.clickPrompt('Play Moana');

                    expect(context.moanaKakamoraLeader).toBeInZone('character');

                    // Select only Doc to move (not Moana)
                    expect(context.player1).toBeAbleToSelectAllOf([
                        context.moanaKakamoraLeader,
                        doc,
                        context.peteGamesReferee
                    ]);
                    context.player1.clickCard(doc);
                    context.player1.clickPrompt('Done');

                    expect(context.player1).toBeAbleToSelectExactly([context.zootopiaPoliceHeadquarters]);
                    context.player1.clickCard(context.zootopiaPoliceHeadquarters);

                    expect(context.zootopiaPoliceHeadquarters.charactersIn).toContain(doc);
                    expect(context.zootopiaPoliceHeadquarters.charactersIn).not.toContain(context.moanaKakamoraLeader);
                });
            });

            describe('play her and select 2 characters to be moved to a location', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['moana_kakamora leader'],
                            character: ['doc_bold knight', 'pete_games referee'],
                            location: ['zootopia_police headquarters'],
                            deck: ['elsa_snow queen', 'basil_practiced detective'],
                            inkwell: 8
                        },
                        player2: {
                            character: ['pluto_guard dog']
                        }
                    });
                });

                it('should move 2 characters to the same location', function () {
                    const { context } = contextRef;

                    const doc = context.docBoldKnight;
                    const pete = context.peteGamesReferee;

                    context.player1.clickCard(context.moanaKakamoraLeader);
                    context.player1.clickPrompt('Play Moana');

                    context.player1.clickCard(doc);
                    context.player1.clickCard(pete);
                    context.player1.clickPrompt('Done');

                    context.player1.clickCard(context.zootopiaPoliceHeadquarters);

                    expect(context.zootopiaPoliceHeadquarters.charactersIn).toContain(doc);
                    expect(context.zootopiaPoliceHeadquarters.charactersIn).toContain(pete);
                    expect(context.zootopiaPoliceHeadquarters.charactersIn.length).toBe(2);
                });
            });

            describe('play her and select 3 characters to be moved to a location', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['moana_kakamora leader'],
                            character: ['doc_bold knight', 'pete_games referee', 'elsa_snow queen'],
                            location: ['zootopia_police headquarters'],
                            deck: ['basil_practiced detective', 'captain hook_forceful duelist'],
                            inkwell: 8
                        },
                        player2: {
                            character: ['pluto_guard dog']
                        }
                    });
                });

                it('should move 3 characters to the same location', function () {
                    const { context } = contextRef;

                    const doc = context.docBoldKnight;
                    const pete = context.peteGamesReferee;
                    const elsa = context.elsaSnowQueen;

                    context.player1.clickCard(context.moanaKakamoraLeader);
                    context.player1.clickPrompt('Play Moana');

                    context.player1.clickCard(doc);
                    context.player1.clickCard(pete);
                    context.player1.clickCard(elsa);
                    context.player1.clickPrompt('Done');

                    context.player1.clickCard(context.zootopiaPoliceHeadquarters);

                    expect(context.zootopiaPoliceHeadquarters.charactersIn).toContain(doc);
                    expect(context.zootopiaPoliceHeadquarters.charactersIn).toContain(pete);
                    expect(context.zootopiaPoliceHeadquarters.charactersIn).toContain(elsa);
                    expect(context.zootopiaPoliceHeadquarters.charactersIn.length).toBe(3);
                });
            });
        });

        describe('interaction with Sugar Rush Speedway - Finish Line', function() {
            describe('when moving characters from board to Sugar Rush, Sugar Rush does not trigger', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['moana_kakamora leader'],
                            character: ['doc_bold knight'],
                            location: ['sugar rush speedway_finish line', 'zootopia_police headquarters'],
                            deck: ['elsa_snow queen', 'basil_practiced detective'],
                            inkwell: 8
                        },
                        player2: {
                            character: ['pluto_guard dog']
                        }
                    });
                });

                it('should not trigger BRING IT HOME when moving character from board to Sugar Rush', function () {
                    const { context } = contextRef;

                    const initialLore = context.player1.lore;
                    const initialHandSize = context.player1.hand.length;

                    context.player1.clickCard(context.moanaKakamoraLeader);
                    context.player1.clickPrompt('Play Moana');

                    // Move only Doc (on board) to Sugar Rush
                    context.player1.clickCard(context.docBoldKnight);
                    context.player1.clickPrompt('Done');
                    context.player1.clickCard(context.sugarRushSpeedwayFinishLine);

                    expect(context.sugarRushSpeedwayFinishLine.charactersIn).toContain(context.docBoldKnight);

                    // Sugar Rush trigger is "when you move a character here FROM A LOCATION" - from board has no parentLocation, so no trigger
                    expect(context.sugarRushSpeedwayFinishLine).toBeInZone('location');
                    expect(context.player1.lore).toBe(initialLore + 1);
                    // Hand: played Moana (1 card), no Sugar Rush draw, so hand is empty
                    expect(context.player1.hand.length).toBe(initialHandSize - 1);
                });
            });

            describe('when moving characters from another location to Sugar Rush, Sugar Rush triggers', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['moana_kakamora leader'],
                            character: ['doc_bold knight'],
                            location: [
                                'sugar rush speedway_finish line',
                                { card: 'zootopia_police headquarters', charactersIn: ['doc_bold knight'] }
                            ],
                            deck: ['elsa_snow queen', 'basil_practiced detective', 'pete_games referee'],
                            inkwell: 8
                        },
                        player2: {
                            character: ['pluto_guard dog']
                        }
                    });
                });

                it('should trigger BRING IT HOME when moving character from another location to Sugar Rush', function () {
                    const { context } = contextRef;

                    const initialLore = context.player1.lore;
                    const initialHandSize = context.player1.hand.length;

                    context.player1.clickCard(context.moanaKakamoraLeader);
                    context.player1.clickPrompt('Play Moana');

                    // Move Doc (at Zootopia) to Sugar Rush
                    context.player1.clickCard(context.docBoldKnight);
                    context.player1.clickPrompt('Done');
                    context.player1.clickCard(context.sugarRushSpeedwayFinishLine);

                    expect(context.sugarRushSpeedwayFinishLine.charactersIn).toContain(context.docBoldKnight);

                    // Sugar Rush optional: banish to gain 3 lore and draw 3 - player should be prompted
                    expect(context.player1).toHaveEnabledPromptButton('Trigger');
                    context.player1.clickPrompt('Trigger');

                    expect(context.sugarRushSpeedwayFinishLine).toBeInZone('discard');
                    expect(context.player1.lore).toBe(initialLore + 3 + 1); // 3 from Sugar Rush trigger + 1 from Moana (1 character moved)
                    // Hand: played Moana (-1), then draw 3 from Sugar Rush
                    expect(context.player1.hand.length).toBe(initialHandSize - 1 + 3);
                });
            });
        });
    });
});
