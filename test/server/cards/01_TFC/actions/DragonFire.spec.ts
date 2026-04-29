describe('Dragon Fire', function () {
    integration(function (contextRef) {
        describe('Banish chosen character', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['dragon fire'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should banish chosen character', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.dragonFire);
                context.player1.clickPrompt('Play Dragon Fire');
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen).toBeInZone('discard');
            });
        });
    });
});
