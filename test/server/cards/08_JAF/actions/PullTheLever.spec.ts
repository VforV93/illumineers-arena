describe('Pull the Lever!', function() {
    integration(function(contextRef) {
        describe('Choose one: • Draw 2 cards. • Each opponent chooses and discards a card.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['pull the lever!'],
                        deck: ['elsa_snow queen', 'doc_bold knight', 'basil_practiced detective', 'pete_games referee'],
                        inkwell: 3
                    },
                    player2: {
                        hand: ['fire the cannons!', 'malicious, mean, and scary'],
                        character: ['pluto_guard dog']
                    }
                });
            });

            it('should allow choosing to draw 2 cards', function () {
                const { context } = contextRef;

                const handSizeBefore = context.player1.hand.length;

                context.player1.clickCard(context.pullTheLever);
                context.player1.clickPrompt('Play Pull the Lever!');
                context.player1.clickPrompt('Draw 2 cards');

                expect(context.player1.hand.length).toBe(handSizeBefore + 2 - 1); // -1 for playing the card
            });

            it('should allow choosing each opponent discards a card', function () {
                const { context } = contextRef;

                const opponentHandSizeBefore = context.player2.hand.length;

                context.player1.clickCard(context.pullTheLever);
                context.player1.clickPrompt('Play Pull the Lever!');
                context.player1.clickPrompt('Each opponent chooses and discards a card');

                context.player2.clickCard(context.fireTheCannons);

                expect(context.player2.hand.length).toBe(opponentHandSizeBefore - 1);
            });
        });
    });
});
