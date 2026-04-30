describe('Basil\'s Magnifying Glass', function () {
    integration(function (contextRef) {
        describe('[FIND WHAT\'S HIDDEN] <EXERT>, 2 — Look at top 3 cards of deck. Reveal an item and put it into hand; put the rest on the bottom.', function () {
            describe('when an item is in the top 3', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            item: ['basil\'s magnifying glass'],
                            deck: ['ruby chromicon', 'elsa_snow queen', 'flounder_voice of reason', 'doc_bold knight'],
                            inkwell: 10
                        },
                        player2: {}
                    });
                });

                it('should put the selected item into hand and send remaining cards to the bottom', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.basilsMagnifyingGlass);
                    context.player1.clickPrompt('[FIND WHAT\'S HIDDEN] <EXERT>, 2 <INK_COST> — Look at the top 3 cards of your deck. You may reveal an item card and put it into your hand. Put the rest on the bottom of your deck in any order.');

                    context.player1.clickCardInDisplayCardPrompt(context.rubyChromicon);

                    context.player1.chooseCardOrder();

                    expect(context.rubyChromicon).toBeInZone('hand');
                    expect(context.basilsMagnifyingGlass.exerted).toBe(true);
                    expect(context.player1.exertedInkCount).toBe(2);
                });
            });

            describe('when no item is in the top 3', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            item: ['basil\'s magnifying glass'],
                            deck: ['elsa_snow queen', 'flounder_voice of reason', 'doc_bold knight', 'basil_practiced detective'],
                            inkwell: 10
                        },
                        player2: {}
                    });
                });

                it('should send all 3 cards to the bottom when no item found', function () {
                    const { context } = contextRef;

                    const deckSizeBefore = context.player1.deck.length;

                    context.player1.clickCard(context.basilsMagnifyingGlass);
                    context.player1.clickPrompt('[FIND WHAT\'S HIDDEN] <EXERT>, 2 <INK_COST> — Look at the top 3 cards of your deck. You may reveal an item card and put it into your hand. Put the rest on the bottom of your deck in any order.');

                    context.player1.clickPrompt('Take nothing');

                    context.player1.chooseCardOrder();

                    expect(context.player1.deck.length).toBe(deckSizeBefore);
                    expect(context.basilsMagnifyingGlass.exerted).toBe(true);
                });
            });
        });
    });
});
