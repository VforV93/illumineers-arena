describe('Under zone card summary', function () {
    integration(function (contextRef) {
        beforeEach(function () {
            return contextRef.setupTestAsync({
                phase: 'action',
                player1: {
                    // gaston_frightful bully has Boost 2
                    character: ['gaston_frightful bully'],
                    deck: ['doc_bold knight', 'basil_practiced detective'],
                    inkwell: 5
                },
                player2: {}
            });
        });

        function boostGaston() {
            const { context } = contextRef;

            context.player1.clickCard(context.gastonFrightfulBully);
            context.player1.clickPrompt('[Boost] 2<INK_COST>');

            const underCards = context.gastonFrightfulBully.getCardsUnder();
            expect(underCards.length).toBe(1);
            return underCards[0];
        }

        it('does not send the uuid of a face-down card to either player', function () {
            const { context } = contextRef;

            const underCard = boostGaston();
            expect(underCard.facedown).toBeTrue();

            for (const viewer of [context.player1Object, context.player2Object]) {
                expect(context.gastonFrightfulBully.getSummary(viewer).underCards).toEqual([{ facedown: true }]);
                expect(JSON.stringify(context.game.getState(viewer.id))).not.toContain(`"${underCard.uuid}"`);
            }
        });

        it('keeps the uuid of a face-up card so the client can show it', function () {
            const { context } = contextRef;

            const underCard = boostGaston();
            underCard.facedown = false;

            for (const viewer of [context.player1Object, context.player2Object]) {
                expect(context.gastonFrightfulBully.getSummary(viewer).underCards).toEqual([{ id: underCard.uuid, facedown: false }]);
            }
        });
    });
});
