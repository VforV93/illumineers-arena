describe("Chip 'n' Dale - Recovery Rangers", function() {
    integration(function(contextRef) {
        describe("[SEARCH AND RESCUE] During your turn, whenever a card is put into your inkwell, you may return a character card from your discard to your hand.", function() {
            describe('when the controller inks a card during their turn', function() {
                beforeEach(function() {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ["chip 'n' dale_recovery rangers"],
                            hand: ['elsa_snow queen', 'doc_bold knight'],
                            discard: ['basil_practiced detective', 'pete_games referee'],
                        },
                        player2: {}
                    });
                });

                it('should prompt the player to optionally return a character from discard to hand', function() {
                    const { context } = contextRef;

                    const initialHandSize = context.player1.hand.length;

                    // Ink a card to trigger SEARCH AND RESCUE
                    context.player1.clickCard('elsa_snow queen');
                    context.player1.clickPrompt('Ink');

                    // Should be able to select a character from discard
                    expect(context.player1).toBeAbleToSelectAllOf([
                        context.basilPracticedDetective,
                        context.peteGamesReferee
                    ]);

                    context.player1.clickCard(context.basilPracticedDetective);

                    // The chosen character should now be in hand
                    expect(context.basilPracticedDetective).toBeInZone('hand');
                    // Hand grew by 1 (the returned character), net: played Ink (-1), returned character (+1) = no change from initial
                    expect(context.player1.hand.length).toBe(initialHandSize);
                });

                it('should allow passing on the optional ability', function() {
                    const { context } = contextRef;

                    const initialDiscardSize = context.player1.discard.length;

                    // Ink a card
                    context.player1.clickCard('elsa_snow queen');
                    context.player1.clickPrompt('Ink');

                    // Pass on the ability
                    context.player1.clickPrompt('Pass');

                    // Discard should be unchanged
                    expect(context.player1.discard.length).toBe(initialDiscardSize);
                    expect(context.basilPracticedDetective).toBeInZone('discard');
                    expect(context.elsaSnowQueen).toBeInZone('inkwell');
                });

                it('should allow choosing no card (canChooseNoCards)', function() {
                    const { context } = contextRef;

                    const initialDiscardSize = context.player1.discard.length;

                    context.player1.clickCard('elsa_snow queen');
                    context.player1.clickPrompt('Ink');

                    // Player can select nothing by clicking Choose nothing
                    context.player1.clickPrompt('Choose nothing');

                    // Discard unchanged, card was still inked
                    expect(context.player1.discard.length).toBe(initialDiscardSize);
                    expect(context.elsaSnowQueen).toBeInZone('inkwell');
                });
            });

            describe('when there are no character cards in discard', function() {
                beforeEach(function() {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ["chip 'n' dale_recovery rangers"],
                            hand: ['elsa_snow queen'],
                            discard: [],
                        },
                        player2: {}
                    });
                });

                it('should still offer the trigger (with no selectable targets)', function() {
                    const { context } = contextRef;

                    context.player1.clickCard('elsa_snow queen');
                    context.player1.clickPrompt('Ink');

                    // Ability is offered but there are no valid targets to return
                    expect(context.elsaSnowQueen).toBeInZone('inkwell');
                });
            });

            describe("when a card is put into the opponent's inkwell during opponent's turn", function() {
                beforeEach(function() {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ["chip 'n' dale_recovery rangers"],
                            discard: ['basil_practiced detective'],
                        },
                        player2: {
                            hand: ['elsa_snow queen'],
                        }
                    });
                });

                it('should NOT trigger SEARCH AND RESCUE', function() {
                    const { context } = contextRef;

                    // Pass player1's action
                    context.player1.passAction();

                    // Player 2 inks a card on their turn
                    context.player2.clickCard('elsa_snow queen');
                    context.player2.clickPrompt('Ink');

                    // Chip 'n' Dale's SEARCH AND RESCUE should not trigger
                    expect(context.elsaSnowQueen).toBeInZone('inkwell');
                    expect(context.basilPracticedDetective).toBeInZone('discard');
                });
            });
        });
    });
});
