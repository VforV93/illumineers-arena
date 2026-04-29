describe('Bestow a Gift', function () {
    integration(function (contextRef) {
        describe('Bestow a Gift - Move 1 damage counter from chosen character to chosen opposing character', function () {
            describe('when source has damage and target exists', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['bestow a gift'],
                            character: [{ card: 'elsa_snow queen', damage: 2 }],
                            inkwell: 2
                        },
                        player2: {
                            character: ['doc_bold knight']
                        }
                    });
                });

                it('should move 1 damage from source character to opposing character', function () {
                    const { context } = contextRef;

                    expect(context.elsaSnowQueen.damage).toBe(2);
                    expect(context.docBoldKnight.damage).toBe(0);

                    context.player1.clickCard(context.bestowAGift);
                    context.player1.clickPrompt('Play Bestow a Gift');

                    // Select source to remove 1 damage from
                    context.player1.setMoveDamagePromptState(new Map([
                        [context.elsaSnowQueen, 1]
                    ]));

                    // Select destination
                    context.player1.clickCard(context.docBoldKnight);

                    expect(context.elsaSnowQueen.damage).toBe(1);
                    expect(context.docBoldKnight.damage).toBe(1);
                    expect(context.bestowAGift).toBeInZone('discard');
                });
            });
        });
    });
});
