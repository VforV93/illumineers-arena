describe('Let the Storm Rage On', function () {
    integration(function (contextRef) {
        describe('Let the Storm Rage On - Deal 2 damage to chosen character, then draw a card', function () {
            describe('when played normally', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['let the storm rage on'],
                            deck: ['basil_practiced detective', 'doc_bold knight'],
                            inkwell: 3
                        },
                        player2: {
                            character: ['elsa_snow queen']
                        }
                    });
                });

                it('should deal 2 damage to chosen character and draw a card', function () {
                    const { context } = contextRef;

                    const initialHandSize = context.player1.hand.length;
                    const initialDeckSize = context.player1.deck.length;

                    expect(context.elsaSnowQueen.damage).toBe(0);

                    context.player1.clickCard(context.letTheStormRageOn);
                    context.player1.clickPrompt('Play Let the Storm Rage On');
                    context.player1.clickCard(context.elsaSnowQueen);

                    // Elsa takes 2 damage (W:3 - 2 = 1, survives)
                    expect(context.elsaSnowQueen.damage).toBe(2);

                    // Drew a card
                    expect(context.player1.hand.length).toBe(initialHandSize - 1 + 1); // -1 for song, +1 drawn
                    expect(context.player1.deck.length).toBe(initialDeckSize - 1);
                    expect(context.letTheStormRageOn).toBeInZone('discard');
                });
            });

            describe('when sung by character with cost 3 or more', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['let the storm rage on'],
                            character: ['elsa_snow queen'],
                            deck: ['basil_practiced detective'],
                            inkwell: 0
                        },
                        player2: {
                            character: ['doc_bold knight']
                        }
                    });
                });

                it('should allow singing with a cost 3+ character', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.letTheStormRageOn);
                    context.player1.clickPrompt('Play Let the Storm Rage On (Sing)');
                    context.player1.clickCard(context.elsaSnowQueen);

                    context.player1.clickCard(context.docBoldKnight);

                    expect(context.docBoldKnight.damage).toBe(2);
                    expect(context.elsaSnowQueen.exerted).toBe(true);
                });
            });
        });
    });
});
