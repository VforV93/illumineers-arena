describe('Cursed Merfolk Ursula\'s Handiwork', function() {
    integration(function(contextRef) {
        describe('Cursed Merfolk Ursula\'s Handiwork\'s ability, [POOR SOULS] Whenever this character is challenged, each opponent chooses and discards a card.', function() {
            describe('when challenged by a single opponent', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['cursed merfolk_ursula\'s handiwork']
                        },
                        player2: {
                            character: ['elsa_snow queen'],
                            hand: ['basil_practiced detective', 'doc_bold knight']
                        }
                    });
                });

                it('should prompt the opponent to choose and discard a card when challenged', function () {
                    const { context } = contextRef;

                    const cursedMerfolk = context.cursedMerfolkUrsulasHandiwork;

                    // Verify Cursed Merfolk starts in play
                    expect(cursedMerfolk).toBeInZone('character');

                    // Quest with Cursed Merfolk to exert it (so it can be challenged)
                    context.player1.clickCard(cursedMerfolk);
                    context.player1.clickPrompt('Quest');
                    expect(cursedMerfolk.exerted).toBe(true);

                    // Pass player1's turn so player2 can act
                    context.player1.passAction();

                    // Get hand count before challenge
                    const handCountBeforeAttack = context.player2.hand.length;

                    // Player2 uses Elsa to challenge Cursed Merfolk
                    context.player2.clickCard(context.elsaSnowQueen);
                    expect(context.player2).toHaveEnabledPromptButtons([
                        'Challenge',
                        'Quest',
                        'Cancel'
                    ]);
                    context.player2.clickPrompt('Challenge');
                    expect(context.player2).toBeAbleToSelectExactly([cursedMerfolk]);
                    context.player2.clickCard(cursedMerfolk);

                    // Ability should trigger - player2 should be prompted to discard a card
                    expect(context.player2).toHavePrompt('Choose a card to discard for Cursed Merfolk Ursula\'s Handiwork\'s effect');

                    expect(context.player2).toBeAbleToSelectAllOf([context.basilPracticedDetective, context.docBoldKnight]);

                    // Select a card to discard
                    const cardToDiscard = context.basilPracticedDetective;
                    context.player2.clickCard(cardToDiscard);

                    // Verify the card was discarded
                    expect(cardToDiscard).toBeInZone('discard');
                    expect(context.player2.hand.length).toBe(handCountBeforeAttack - 1);
                });
            });

            describe('when challenged and opponent has no cards in hand', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['elsa_snow queen'],
                            hand: []
                        },
                        player2: {
                            character: [
                                {
                                    card: 'cursed merfolk_ursula\'s handiwork',
                                    exerted: true
                                }
                            ],
                            hand: []
                        }
                    });
                });

                it('should trigger the ability when challenged even with minimal hand', function () {
                    const { context } = contextRef;

                    const cursedMerfolk = context.cursedMerfolkUrsulasHandiwork;
                    expect(cursedMerfolk.exerted).toBe(true);

                    // Player1 uses Elsa to challenge Cursed Merfolk
                    context.player1.clickCard(context.elsaSnowQueen);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Challenge',
                        'Quest',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Challenge');
                    context.player1.clickCard(cursedMerfolk);

                    expect(context.player1).not.toHavePrompt('Choose a card to discard for Cursed Merfolk Ursula\'s Handiwork\'s effect');
                });
            });
        });
    });
});
