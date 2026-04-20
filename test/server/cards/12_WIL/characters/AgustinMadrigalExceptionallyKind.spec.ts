describe('Agustin Madrigal Exceptionally Kind', function () {
    integration(function (contextRef) {
        describe('Support keyword - adds strength to another character when questing', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'agustin madrigal_exceptionally kind',  // 3/6, cost 4
                            'doc_bold knight'  // 1/4
                        ],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should offer to add its strength to another character when questing', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.agustinMadrigalExceptionallyKind);
                context.player1.clickPrompt('Quest');

                // Support triggers — choose another character to boost
                expect(context.player1).toBeAbleToSelectAllOf([context.docBoldKnight]);
                context.player1.clickCard(context.docBoldKnight);

                // Doc gains Agustin's 3 strength this turn (total 4)
                expect(context.docBoldKnight.getStrength()).toBe(4);
            });
        });
    });
});
