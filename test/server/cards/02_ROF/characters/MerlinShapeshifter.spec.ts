describe('Merlin Shapeshifter', function () {
    integration(function (contextRef) {
        describe('[BATTLE OF WITS] Whenever one of your other characters is returned to your hand from play, this character gets +1 strength this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['merlin_shapeshifter', 'elsa_snow queen']
                    },
                    player2: {
                        hand: ['mother knows best'],
                        inkwell: 3
                    }
                });
            });

            it('should gain +1 strength when another character is returned from play to hand', function () {
                const { context } = contextRef;

                const baseSt = context.merlinShapeshifter.getStrength();

                context.player1.passAction();

                context.player2.clickCard(context.motherKnowsBest);
                context.player2.clickPrompt('Play Mother Knows Best');
                context.player2.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen).toBeInZone('hand');
                expect(context.merlinShapeshifter.getStrength()).toBe(baseSt + 1);
            });

            it('should reset to base strength next turn', function () {
                const { context } = contextRef;

                const baseSt = context.merlinShapeshifter.getStrength();

                context.player1.passAction();

                context.player2.clickCard(context.motherKnowsBest);
                context.player2.clickPrompt('Play Mother Knows Best');
                context.player2.clickCard(context.elsaSnowQueen);

                expect(context.merlinShapeshifter.getStrength()).toBe(baseSt + 1);

                context.player2.passAction();
                context.player1.passAction();
                context.player2.passAction();

                expect(context.merlinShapeshifter.getStrength()).toBe(baseSt);
            });
        });
    });
});
