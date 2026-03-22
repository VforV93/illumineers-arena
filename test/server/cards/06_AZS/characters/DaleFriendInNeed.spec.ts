describe('Dale - Friend in Need', function() {
    integration(function(contextRef) {
        describe('enters play exerted if no character named Chip is in play', function() {
            beforeEach(function() {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['dale_friend in need'],
                        inkwell: 20,
                    },
                    player2: {}
                });
            });

            it('should enter play exerted', function() {
                const { context } = contextRef;
                context.player1.clickCard('dale_friend in need');
                context.player1.clickPrompt('Play Dale');
                expect(context.daleFriendInNeed).toBeInZone('character');
                expect(context.daleFriendInNeed.exerted).toBe(true);
            });
        });

        describe('enters play ready if a character named Chip is in play', function() {
            beforeEach(function() {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['chip_ranger leader'],
                        hand: ['dale_friend in need'],
                        inkwell: 20,
                    },
                    player2: {}
                });
            });

            it('should enter play ready when Chip Ranger Leader is in play', function() {
                const { context } = contextRef;
                context.player1.clickCard('dale_friend in need');
                context.player1.clickPrompt('Play Dale');
                expect(context.daleFriendInNeed).toBeInZone('character');
                expect(context.daleFriendInNeed.exerted).toBe(false);
            });
        });

        describe('enters play ready if Chip \'n\' Dale Recovery Rangers is in play (counts as Chip)', function() {
            beforeEach(function() {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['chip \'n\' dale_recovery rangers'],
                        hand: ['dale_friend in need'],
                        inkwell: 20,
                    },
                    player2: {}
                });
            });

            it('should enter play ready because Chip \'n\' Dale counts as Chip', function() {
                const { context } = contextRef;
                context.player1.clickCard('dale_friend in need');
                context.player1.clickPrompt('Play Dale');
                expect(context.daleFriendInNeed).toBeInZone('character');
                expect(context.daleFriendInNeed.exerted).toBe(false);
            });
        });
    });
});
