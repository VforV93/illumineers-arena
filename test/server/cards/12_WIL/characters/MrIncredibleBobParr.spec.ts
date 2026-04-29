describe('Mr. Incredible Bob Parr', function () {
    integration(function (contextRef) {
        describe('basic - can be played and enters character zone', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['mr. incredible_bob parr'],
                        inkwell: 2
                    },
                    player2: {}
                });
            });

            it('should enter play in the character zone', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.mrIncredibleBobParr);
                context.player1.clickPrompt('Play Mr. Incredible');

                expect(context.mrIncredibleBobParr).toBeInZone('character');
            });
        });
    });
});
