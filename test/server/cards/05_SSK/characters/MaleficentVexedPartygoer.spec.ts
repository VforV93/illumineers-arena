describe('Maleficent Vexed Partygoer', function() {
    integration(function(contextRef) {
        describe('Maleficent Vexed Partygoer\'s ability [WHAT AN AWKWARD SITUATION] Whenever this character quests, you may choose and discard a card to return chosen character, item, or location with cost 3 or less to their player\'s hand.', function() {
            describe('when Maleficent quests', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['maleficent_vexed partygoer'],
                            hand: ['basil_practiced detective']
                        }
                    });
                });

                it('should be able to quest and gain lore', function () {
                    const { context } = contextRef;

                    const initialLore = context.player1.lore;

                    // Quest with Maleficent
                    context.player1.clickCard(context.maleficentVexedPartygoer);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Quest',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Quest');

                    // Should trigger optional ability
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Trigger',
                        'Pass'
                    ]);
                    context.player1.clickPrompt('Pass');

                    expect(context.maleficentVexedPartygoer.exerted).toBe(true);
                    expect(context.player1.lore).toBe(initialLore + 2); // Maleficent has 2 lore
                });
            });

            describe('when Maleficent quests and returns opponent\'s 1-cost character', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['maleficent_vexed partygoer'],
                            hand: ['ariel_adventurous collector', 'cinderella_stouthearted']
                        },
                        player2: {
                            character: ['basil_practiced detective', 'prince eric_seafaring prince'] // 1 cost and 3 cost
                        }
                    });
                });

                it('should discard a card and return a 1-cost character to opponent\'s hand', function () {
                    const { context } = contextRef;

                    const initialHandSize = context.player1.hand.length;
                    const initialOpponentHandSize = context.player2.hand.length;

                    // Quest with Maleficent
                    context.player1.clickCard(context.maleficentVexedPartygoer);
                    context.player1.clickPrompt('Quest');

                    // Trigger the ability
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Trigger',
                        'Pass'
                    ]);
                    context.player1.clickPrompt('Trigger');

                    // Should prompt to discard a card
                    expect(context.player1).toBeAbleToSelectExactly([
                        context.arielAdventurousCollector,
                        context.cinderellaStouthearted
                    ]);
                    context.player1.clickCard(context.arielAdventurousCollector);

                    // The discard must resolve before the bounce target prompt opens.
                    expect(context.arielAdventurousCollector).toBeInZone('discard');

                    // Should now be able to target characters with cost 3 or less
                    expect(context.player1).toBeAbleToSelectExactly([
                        context.basilPracticedDetective,
                        context.princeEricSeafaringPrince
                    ]);
                    context.player1.clickCard(context.basilPracticedDetective);

                    // Verify the card was discarded and opponent's card returned
                    expect(context.player1.hand.length).toBe(initialHandSize - 1);
                    expect(context.arielAdventurousCollector).toBeInZone('discard');
                    expect(context.basilPracticedDetective).toBeInZone('hand');
                    expect(context.player2.hand.length).toBe(initialOpponentHandSize + 1);
                });
            });

            describe('when Maleficent quests and returns opponent\'s 3-cost character', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['maleficent_vexed partygoer'],
                            hand: ['doc_bold knight', 'elsa_snow queen']
                        },
                        player2: {
                            character: ['huey_reliable leader', 'mickey mouse_brave little prince'] // 1 cost and 3 cost
                        }
                    });
                });

                it('should discard a card and return a 3-cost character to opponent\'s hand', function () {
                    const { context } = contextRef;

                    // Quest with Maleficent
                    context.player1.clickCard(context.maleficentVexedPartygoer);
                    context.player1.clickPrompt('Quest');

                    // Trigger the ability
                    context.player1.clickPrompt('Trigger');

                    // Discard a card
                    context.player1.clickCard(context.docBoldKnight);

                    // Target the 3-cost character
                    expect(context.player1).toBeAbleToSelectExactly([
                        context.hueyReliableLeader,
                        context.mickeyMouseBraveLittlePrince
                    ]);
                    context.player1.clickCard(context.mickeyMouseBraveLittlePrince);

                    // Verify 3-cost character was returned
                    expect(context.mickeyMouseBraveLittlePrince).toBeInZone('hand');
                });
            });

            describe('when Maleficent quests and returns own character with cost 3 or less', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['maleficent_vexed partygoer', 'tigger_one of a kind'], // 3 cost Tigger
                            hand: ['basil_practiced detective']
                        }
                    });
                });

                it('should be able to return own character to hand', function () {
                    const { context } = contextRef;

                    const initialHandSize = context.player1.hand.length;

                    // Quest with Maleficent
                    context.player1.clickCard(context.maleficentVexedPartygoer);
                    context.player1.clickPrompt('Quest');

                    // Trigger the ability
                    context.player1.clickPrompt('Trigger');

                    // Discard a card
                    context.player1.clickCard(context.basilPracticedDetective);

                    // Target own character
                    expect(context.player1).toBeAbleToSelectExactly([
                        context.tiggerOneOfAKind
                    ]);
                    context.player1.clickCard(context.tiggerOneOfAKind);

                    // Verify card was returned to hand
                    expect(context.tiggerOneOfAKind).toBeInZone('hand');
                    expect(context.player1.hand.length).toBe(initialHandSize); // -1 discard, +1 return
                });
            });

            describe('when Maleficent quests and there are items in play', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['maleficent_vexed partygoer'],
                            hand: ['ariel_adventurous collector']
                        },
                        player2: {
                            character: ['basil_practiced detective'],
                            item: ['emerald chromicon'] // 2 cost
                        }
                    });
                });

                it('should be able to return an item with cost 3 or less to hand', function () {
                    const { context } = contextRef;

                    // Quest with Maleficent
                    context.player1.clickCard(context.maleficentVexedPartygoer);
                    context.player1.clickPrompt('Quest');

                    // Trigger the ability
                    context.player1.clickPrompt('Trigger');

                    // Discard a card
                    context.player1.clickCard(context.arielAdventurousCollector);

                    // Should be able to select character and item with cost 3 or less
                    expect(context.player1).toBeAbleToSelectExactly([
                        context.basilPracticedDetective,
                        context.emeraldChromicon
                    ]);
                    context.player1.clickCard(context.emeraldChromicon);

                    // Verify item was returned
                    expect(context.emeraldChromicon).toBeInZone('hand');
                });
            });

            describe('when Maleficent quests and there are locations in play', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['maleficent_vexed partygoer'],
                            hand: ['doc_bold knight']
                        },
                        player2: {
                            character: ['huey_reliable leader'],
                            location: ['the library_a gift for belle'] // 3 cost
                        }
                    });
                });

                it('should be able to return a location with cost 3 or less to hand', function () {
                    const { context } = contextRef;

                    // Quest with Maleficent
                    context.player1.clickCard(context.maleficentVexedPartygoer);
                    context.player1.clickPrompt('Quest');

                    // Trigger the ability
                    context.player1.clickPrompt('Trigger');

                    // Discard a card
                    context.player1.clickCard(context.docBoldKnight);

                    // Target the location
                    expect(context.player1).toBeAbleToSelectExactly([
                        context.hueyReliableLeader,
                        context.theLibraryAGiftForBelle
                    ]);
                    context.player1.clickCard(context.theLibraryAGiftForBelle);

                    // Verify location was returned
                    expect(context.theLibraryAGiftForBelle).toBeInZone('hand');
                });
            });

            describe('when there are cards with cost greater than 3 in play', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['maleficent_vexed partygoer'],
                            hand: ['ariel_adventurous collector']
                        },
                        player2: {
                            character: ['cinderella_stouthearted', 'mulan_imperial soldier'] // 7 cost and 5 cost
                        }
                    });
                });

                it('should not be able to target cards with cost greater than 3', function () {
                    const { context } = contextRef;

                    // Quest with Maleficent
                    context.player1.clickCard(context.maleficentVexedPartygoer);
                    context.player1.clickPrompt('Quest');

                    // Trigger the ability
                    context.player1.clickPrompt('Trigger');

                    // Discard a card
                    context.player1.clickCard(context.arielAdventurousCollector);

                    // Should not be able to select any cards (all cost > 3)
                    expect(context.player1).not.toBeAbleToSelect(context.cinderellaStouthearted);
                    expect(context.player1).not.toBeAbleToSelect(context.mulanImperialSoldier);
                });
            });

            describe('when there are no valid targets in play', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['maleficent_vexed partygoer'],
                            hand: ['ariel_adventurous collector']
                        }
                    });
                });

                it('should allow discarding but skip targeting if no valid targets', function () {
                    const { context } = contextRef;

                    const initialHandSize = context.player1.hand.length;

                    // Quest with Maleficent
                    context.player1.clickCard(context.maleficentVexedPartygoer);
                    context.player1.clickPrompt('Quest');

                    // Trigger the ability
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Trigger',
                        'Pass'
                    ]);
                    context.player1.clickPrompt('Trigger');

                    // Should prompt to discard
                    expect(context.player1).toBeAbleToSelectExactly([
                        context.arielAdventurousCollector
                    ]);
                    context.player1.clickCard(context.arielAdventurousCollector);

                    // No targets available, should not prompt for selection
                    expect(context.arielAdventurousCollector).toBeInZone('discard');
                    expect(context.player1.hand.length).toBe(initialHandSize - 1);
                });
            });

            describe('when Maleficent has no cards in hand to discard', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['maleficent_vexed partygoer'],
                            hand: []
                        },
                        player2: {
                            character: ['basil_practiced detective']
                        }
                    });
                });

                it('should not trigger the ability if no cards in hand to discard', function () {
                    const { context } = contextRef;

                    // Quest with Maleficent
                    context.player1.clickCard(context.maleficentVexedPartygoer);
                    context.player1.clickPrompt('Quest');

                    // Should not prompt for ability (no cards to discard)
                    expect(context.maleficentVexedPartygoer.exerted).toBe(true);
                    expect(context.basilPracticedDetective).toBeInZone('character');

                    expect(context.player1).not.toHaveEnabledPromptButtons([
                        'Trigger',
                        'Pass'
                    ]);
                });
            });
        });
    });
});

