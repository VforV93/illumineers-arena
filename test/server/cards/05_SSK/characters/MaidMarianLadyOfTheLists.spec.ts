describe('Maid Marian Lady Of The Lists', function () {
    integration(function (contextRef) {
        describe('[IF IT PLEASES THE LADY] When you play this character, chosen opposing character gets -5 Strength until the start of your next turn.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['maid marian_lady of the lists'],
                        inkwell: 10
                    },
                    player2: {
                        character: ['yzma_scary beyond all reason']
                    }
                });
            });

            it('should reduce chosen opposing character strength by 5', function () {
                const { context } = contextRef;

                const baseStrength = context.yzmaScaryBeyondAllReason.getStrength();

                context.player1.clickCard(context.maidMarianLadyOfTheLists);
                context.player1.clickPrompt('Play Maid Marian');

                context.player1.clickCard(context.yzmaScaryBeyondAllReason);

                expect(context.yzmaScaryBeyondAllReason.getStrength()).toBe(Math.max(0, baseStrength - 5));
                expect(context.maidMarianLadyOfTheLists).toBeInZone('character');
            });
        });
    });
});
