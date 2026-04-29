describe('Let It Go', function () {
    integration(function (contextRef) {
        describe('Put chosen character into their player\'s inkwell facedown and exerted', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['let it go'],
                        character: ['pete_born to cheat'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['elsa_snow queen', 'yzma_scary beyond all reason']
                    }
                });
            });

            it('should put chosen opponent character into their inkwell', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.letItGo);
                context.player1.clickPrompt('Play Let It Go');
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen).toBeInZone('inkwell');
                expect(context.yzmaScaryBeyondAllReason).toBeInZone('character');
            });

            it('should put chosen own character into own inkwell', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.letItGo);
                context.player1.clickPrompt('Play Let It Go');
                context.player1.clickCard(context.peteBornToCheat);

                expect(context.peteBornToCheat).toBeInZone('inkwell');
            });
        });
    });
});
