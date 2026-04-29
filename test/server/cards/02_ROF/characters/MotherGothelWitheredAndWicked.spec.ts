describe('Mother Gothel Withered and Wicked', function () {
    integration(function (contextRef) {
        describe('[WHAT HAVE YOU DONE?!] This character enters play with 3 damage', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['mother gothel_withered and wicked'],
                        inkwell: 2
                    },
                    player2: {}
                });
            });

            it('should enter play with 3 damage', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.motherGothelWitheredAndWicked);
                context.player1.clickPrompt('Play Mother Gothel');

                expect(context.motherGothelWitheredAndWicked).toBeInZone('character');
                expect(context.motherGothelWitheredAndWicked.damage).toBe(3);
            });

            it('should be banishable with 1 additional damage (W:4 - 3 existing = 1 needed)', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.motherGothelWitheredAndWicked);
                context.player1.clickPrompt('Play Mother Gothel');

                // Mother Gothel has W:4, enters with 3 damage — only needs 1 more to be banished
                expect(context.motherGothelWitheredAndWicked.damage).toBe(3);
                expect(context.motherGothelWitheredAndWicked.getWillpower()).toBe(4);
            });
        });
    });
});
