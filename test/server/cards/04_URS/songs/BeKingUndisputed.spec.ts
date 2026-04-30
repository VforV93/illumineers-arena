describe('Be King Undisputed', function () {
    integration(function (contextRef) {
        describe('Each opponent chooses and banishes one of their characters', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['be king undisputed'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['elsa_snow queen', 'yzma_scary beyond all reason']
                    }
                });
            });

            it('should have opponent choose and banish one of their characters', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.beKingUndisputed);
                context.player1.clickPrompt('Play Be King Undisputed');

                // Opponent chooses which of their characters to banish
                expect(context.player2).toBeAbleToSelectAllOf([context.elsaSnowQueen, context.yzmaScaryBeyondAllReason]);
                context.player2.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen).toBeInZone('discard');
                expect(context.yzmaScaryBeyondAllReason).toBeInZone('character');
            });

            it('should allow opponent to choose either character', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.beKingUndisputed);
                context.player1.clickPrompt('Play Be King Undisputed');

                context.player2.clickCard(context.yzmaScaryBeyondAllReason);

                expect(context.yzmaScaryBeyondAllReason).toBeInZone('discard');
                expect(context.elsaSnowQueen).toBeInZone('character');
            });
        });
    });
});
