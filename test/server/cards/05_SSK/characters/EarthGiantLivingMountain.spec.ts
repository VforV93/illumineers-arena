describe('Earth Giant Living Mountain', function () {
    integration(function (contextRef) {
        describe('[UNEARTHED] When you play this character, each opponent draws a card.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['earth giant_living mountain'],
                        inkwell: 10
                    },
                    player2: {
                        deck: ['elsa_snow queen', 'yzma_scary beyond all reason', 'basil_practiced detective']
                    }
                });
            });

            it('should cause each opponent to draw a card', function () {
                const { context } = contextRef;

                const initialOpponentHandSize = context.player2.hand.length;

                context.player1.clickCard(context.earthGiantLivingMountain);
                context.player1.clickPrompt('Play Earth Giant');

                expect(context.player2.hand.length).toBe(initialOpponentHandSize + 1);
                expect(context.earthGiantLivingMountain).toBeInZone('character');
            });
        });
    });
});
