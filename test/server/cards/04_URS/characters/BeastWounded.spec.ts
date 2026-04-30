describe('Beast Wounded', function () {
    integration(function (contextRef) {
        describe('[THAT HURTS!] This character enters play with 4 damage', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['beast_wounded'],
                        inkwell: 3
                    },
                    player2: {}
                });
            });

            it('should enter play with 4 damage', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.beastWounded);
                context.player1.clickPrompt('Play Beast');

                expect(context.beastWounded).toBeInZone('character');
                expect(context.beastWounded.damage).toBe(4);
            });

            it('should enter play but not be banished since W:6 > 4 damage', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.beastWounded);
                context.player1.clickPrompt('Play Beast');

                // Beast Wounded W:6, has 4 damage — still alive
                expect(context.beastWounded).toBeInZone('character');
                expect(context.beastWounded.damage).toBe(4);
                expect(context.beastWounded.getWillpower()).toBe(6);
            });
        });
    });
});
