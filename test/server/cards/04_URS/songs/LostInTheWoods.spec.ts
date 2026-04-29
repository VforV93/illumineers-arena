describe('Lost in the Woods', function () {
    integration(function (contextRef) {
        describe('All opposing characters get -2 strength until start of your next turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['lost in the woods'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['elsa_snow queen', 'yzma_scary beyond all reason']
                    }
                });
            });

            it('should reduce all opposing character strength by 2', function () {
                const { context } = contextRef;

                const elsaBaseStr = context.elsaSnowQueen.getStrength();
                const yzmaBaseStr = context.yzmaScaryBeyondAllReason.getStrength();

                context.player1.clickCard(context.lostInTheWoods);
                context.player1.clickPrompt('Play Lost in the Woods');

                expect(context.elsaSnowQueen.getStrength()).toBe(elsaBaseStr - 2);
                expect(context.yzmaScaryBeyondAllReason.getStrength()).toBe(yzmaBaseStr - 2);
            });

            it('should restore strength at start of player1 next turn', function () {
                const { context } = contextRef;

                const elsaBaseStr = context.elsaSnowQueen.getStrength();

                context.player1.clickCard(context.lostInTheWoods);
                context.player1.clickPrompt('Play Lost in the Woods');

                expect(context.elsaSnowQueen.getStrength()).toBe(elsaBaseStr - 2);

                context.player1.passAction();
                context.player2.passAction();

                expect(context.elsaSnowQueen.getStrength()).toBe(elsaBaseStr);
            });
        });
    });
});
