describe('Daisy Duck Donald\'s Date', function() {
    integration(function(contextRef) {
        describe('Daisy Duck Donald\'s Date\'s ability, whenever this character quests, each opponent reveals the top card of their deck. If it\'s a character card, they may put it into their hand. Otherwise, they put it on the bottom of their deck.', function() {
            describe('when the revealed card is a character', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['daisy duck_donald\'s date']
                        },
                        player2: {
                            character: ['basil_practiced detective'],
                            deck: ['elsa_snow queen', 'doc_bold knight', 'pete_games referee']
                        }
                    });
                });

                it('should allow opponent to put the revealed character card into their hand', function () {
                    const { context } = contextRef;

                    const initialHandCount = context.player2.hand.length;

                    // Quest with Daisy Duck
                    context.player1.clickCard(context.daisyDuckDonaldsDate);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Quest',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Quest');

                    // Player1 should see reveal prompt
                    expect(context.player1).toHavePrompt('Reveal the top card of your opponent\'s deck');
                    context.player1.clickPrompt('Done');

                    // Player2 should see reveal prompt and be asked if they want to put it in hand
                    expect(context.player2).toHavePrompt('Reveal the top card of your deck');
                    context.player2.clickPrompt('Done');

                    expect(context.player2).toHavePrompt('Trigger the ability \'Put the revealed card into your hand?\' or pass');
                    expect(context.player2).toHaveEnabledPromptButtons([
                        'Trigger',
                        'Pass'
                    ]);
                    context.player2.clickPrompt('Trigger');

                    // Verify the card was added to hand
                    expect(context.player2.hand.length).toBe(initialHandCount + 1);
                    expect(context.elsaSnowQueen).toBeInZone('hand');
                    expect(context.player1.lore).toBe(2);
                });

                it('should allow opponent to decline putting the revealed character card into their hand', function () {
                    const { context } = contextRef;

                    const initialHandCount = context.player2.hand.length;

                    // Quest with Daisy Duck
                    context.player1.clickCard(context.daisyDuckDonaldsDate);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Quest',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Quest');

                    // Player1 should see reveal prompt
                    expect(context.player1).toHavePrompt('Reveal the top card of your opponent\'s deck');
                    context.player1.clickPrompt('Done');

                    // Player2 should see reveal prompt and be asked if they want to put it in hand
                    expect(context.player2).toHavePrompt('Reveal the top card of your deck');
                    context.player2.clickPrompt('Done');

                    expect(context.player2).toHavePrompt('Trigger the ability \'Put the revealed card into your hand?\' or pass');
                    expect(context.player2).toHaveEnabledPromptButtons([
                        'Trigger',
                        'Pass'
                    ]);
                    context.player2.clickPrompt('Pass');

                    // Verify the card stayed on top of deck (not added to hand)
                    expect(context.player2.hand.length).toBe(initialHandCount);
                    expect(context.elsaSnowQueen).toBeInZone('deck');
                    expect(context.player1.lore).toBe(2);
                });
            });

            describe('when the revealed card is not a character', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['daisy duck_donald\'s date']
                        },
                        player2: {
                            character: ['basil_practiced detective'],
                            deck: ['be prepared', 'doc_bold knight', 'pete_games referee']
                        }
                    });
                });

                it('should automatically put the revealed non-character card on the bottom of opponent\'s deck', function () {
                    const { context } = contextRef;

                    const initialHandCount = context.player2.hand.length;
                    const initialDeckCount = context.player2.deck.length;

                    // Quest with Daisy Duck
                    context.player1.clickCard(context.daisyDuckDonaldsDate);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Quest',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Quest');

                    // Player1 should see reveal prompt
                    expect(context.player1).toHavePrompt('Reveal the top card of your opponent\'s deck');
                    context.player1.clickPrompt('Done');

                    // Player2 should see reveal prompt
                    expect(context.player2).toHavePrompt('Reveal the top card of your deck');
                    context.player2.clickPrompt('Done');

                    // Card should be on bottom of deck, not in hand
                    expect(context.player2.hand.length).toBe(initialHandCount);
                    expect(context.player2.deck.length).toBe(initialDeckCount);
                    expect(context.bePrepared).toBeInBottomOfDeck(context.player2, 1);
                    expect(context.player1.lore).toBe(2);
                });
            });

            describe('when Daisy quests normally', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['daisy duck_donald\'s date']
                        },
                        player2: {
                            character: ['basil_practiced detective'],
                            deck: ['elsa_snow queen']
                        }
                    });
                });

                it('should add lore to player1 when questing', function () {
                    const { context } = contextRef;

                    expect(context.player1.lore).toBe(0);

                    // Quest with Daisy Duck
                    context.player1.clickCard(context.daisyDuckDonaldsDate);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Quest',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Quest');

                    // Player1 should see reveal prompt
                    expect(context.player1).toHavePrompt('Reveal the top card of your opponent\'s deck');
                    context.player1.clickPrompt('Done');

                    // Player2 should see reveal prompt
                    expect(context.player2).toHavePrompt('Reveal the top card of your deck');
                    context.player2.clickPrompt('Done');

                    // Decline to take card
                    context.player2.clickPrompt('Pass');

                    // Verify lore was added
                    expect(context.player1.lore).toBe(2);
                });
            });
        });
    });
});

