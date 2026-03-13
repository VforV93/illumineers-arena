describe('Nibs Lost Boy', function() {
    integration(function(contextRef) {
        describe('Nibs Lost Boy\'s ability [LOOK WHO\'S BACK] When this character is banished in a challenge, return this card to your hand.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['nibs_lost boy']
                    },
                    player2: {
                        character: ['stitch_carefree surfer']
                    }
                });
            });

            it('should return Nibs to hand when banished in a challenge as the target', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                // Nibs quests to become exerted
                context.player1.clickCard(context.nibsLostBoy);
                context.player1.clickPrompt('Quest');
                context.player1.passAction();

                // Player 2 challenges Nibs with Stitch
                context.player2.clickCard(context.stitchCarefreeSurfer);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.nibsLostBoy);

                // Nibs should return to hand, not go to discard
                expect(context.nibsLostBoy).toBeInZone('hand');
                expect(context.player1.hand.length).toBe(initialHandSize + 1);
            });

            it('should return Nibs to hand when he challenges and gets banished', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                // Player 1 must pass before player 2 can take their turn action
                context.player1.passAction();

                // Stitch quests to become exerted
                context.player2.clickCard(context.stitchCarefreeSurfer);
                context.player2.clickPrompt('Quest');
                context.player2.passAction();

                // Nibs challenges Stitch and gets banished
                context.player1.clickCard(context.nibsLostBoy);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.stitchCarefreeSurfer);

                // Nibs should return to hand
                expect(context.nibsLostBoy).toBeInZone('hand');
                // Player 1 also drew for turn before declaring the challenge
                expect(context.player1.hand.length).toBe(initialHandSize + 2);
            });
        });
    });
});
