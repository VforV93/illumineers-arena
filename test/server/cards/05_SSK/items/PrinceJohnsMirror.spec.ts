describe('Prince John\'s Mirror', function () {
    integration(function (contextRef) {
        describe('[YOU LOOK REGAL] If you have Prince John in play, you pay 1 less to play this item.', function () {
            describe('when Prince John is in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['prince john\'s mirror'],
                            character: ['prince john_greediest of all'],
                            inkwell: 10
                        },
                        player2: {}
                    });
                });

                it('should cost 1 less when Prince John is in play', function () {
                    const { context } = contextRef;

                    const inkBefore = context.player1.exertedInkCount;

                    context.player1.clickCard(context.princeJohnsMirror);
                    context.player1.clickPrompt('Play Prince John\'s Mirror');

                    // Mirror costs 3, with Prince John discount = 2
                    expect(context.princeJohnsMirror).toBeInZone('item');
                    expect(context.player1.exertedInkCount).toBe(inkBefore + 2);
                });
            });

            describe('when Prince John is not in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['prince john\'s mirror'],
                            inkwell: 10
                        },
                        player2: {}
                    });
                });

                it('should cost full price without Prince John', function () {
                    const { context } = contextRef;

                    const inkBefore = context.player1.exertedInkCount;

                    context.player1.clickCard(context.princeJohnsMirror);
                    context.player1.clickPrompt('Play Prince John\'s Mirror');

                    expect(context.princeJohnsMirror).toBeInZone('item');
                    expect(context.player1.exertedInkCount).toBe(inkBefore + 3);
                });
            });
        });

        describe('[A FEELING OF POWER] At the end of each opponent\'s turn, if they have more than 3 cards in hand, they discard until they have 3.', function () {
            describe('when opponent has more than 3 cards', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            item: ['prince john\'s mirror']
                        },
                        player2: {
                            hand: ['elsa_snow queen', 'flounder_voice of reason', 'basil_practiced detective'],
                            deck: ['doc_bold knight']
                        }
                    });
                });

                it('should force opponent to discard down to 3 cards at end of their turn', function () {
                    const { context } = contextRef;

                    context.player1.passAction();

                    // Player2 draws 1 card during their draw step → now has 4 cards
                    context.player2.passAction();

                    // Mirror triggers: player2 must discard 1 card (4 → 3), Single mode = no Done
                    context.player2.clickCard(context.elsaSnowQueen);

                    expect(context.player2.hand.length).toBe(3);
                });
            });

            describe('when opponent has 3 or fewer cards', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            item: ['prince john\'s mirror']
                        },
                        player2: {
                            hand: ['elsa_snow queen', 'flounder_voice of reason'],
                            deck: ['basil_practiced detective', 'doc_bold knight']
                        }
                    });
                });

                it('should not force discard when opponent has 3 or fewer cards', function () {
                    const { context } = contextRef;

                    context.player1.passAction();
                    // Player2 draws during their draw step → has 3 cards total, mirror does not trigger
                    context.player2.passAction();

                    expect(context.player2.hand.length).toBe(3);
                });
            });
        });
    });
});
