describe('King Candy Sweet Abomination', function () {
    integration(function (contextRef) {
        describe('[CHANGING THE CODE] When you play this character, you may draw 2 cards, then put a card from your hand on the bottom of your deck.', function () {
            describe('when accepting the ability', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['king candy_sweet abomination'],
                            deck: ['elsa_snow queen', 'yzma_scary beyond all reason', 'basil_practiced detective'],
                            inkwell: 10
                        },
                        player2: {}
                    });
                });

                it('should draw 2 cards then put one on the bottom of deck', function () {
                    const { context } = contextRef;

                    const initialHandSize = context.player1.hand.length;
                    const initialDeckSize = context.player1.deck.length;

                    context.player1.clickCard(context.kingCandySweetAbomination);
                    context.player1.clickPrompt('Play King Candy');

                    // Optional ability
                    expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                    context.player1.clickPrompt('Trigger');

                    // Now hand has +2 drawn cards; prompt to put one on bottom
                    // Pick one card to put on bottom of deck
                    context.player1.clickCard(context.elsaSnowQueen);

                    // KC left hand (-1), drew 2 (+2), put 1 back (-1) = same as initial
                    expect(context.player1.hand.length).toBe(initialHandSize);
                    // Deck has -2 + 1 = -1 cards
                    expect(context.player1.deck.length).toBe(initialDeckSize - 1);
                    expect(context.elsaSnowQueen).toBeInZone('deck');
                });
            });

            describe('when passing the ability', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['king candy_sweet abomination'],
                            inkwell: 10
                        },
                        player2: {}
                    });
                });

                it('should not draw when passing', function () {
                    const { context } = contextRef;

                    const initialHandSize = context.player1.hand.length;

                    context.player1.clickCard(context.kingCandySweetAbomination);
                    context.player1.clickPrompt('Play King Candy');

                    expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                    context.player1.clickPrompt('Pass');

                    // Hand minus played King Candy = initialHandSize - 1 (King Candy goes to character zone)
                    expect(context.player1.hand.length).toBe(initialHandSize - 1);
                });
            });
        });
    });
});
