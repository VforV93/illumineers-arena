describe('Buzz Lightyear Space Ranger', function () {
    integration(function (contextRef) {
        describe('basic - can be played and enters character zone', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['buzz lightyear_space ranger'],
                        inkwell: 3
                    },
                    player2: {}
                });
            });

            it('should enter play in the character zone', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.buzzLightyearSpaceRanger);
                context.player1.clickPrompt('Play Buzz Lightyear');

                expect(context.buzzLightyearSpaceRanger).toBeInZone('character');
            });
        });
    });
});
