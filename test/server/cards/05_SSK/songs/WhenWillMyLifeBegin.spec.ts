describe('When Will My Life Begin?', function () {
    integration(function (contextRef) {
        describe('Chosen character can\'t challenge during their next turn. Draw a card.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['when will my life begin?'],
                        deck: ['doc_bold knight'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should prevent the chosen character from challenging on their next turn', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.whenWillMyLifeBegin);
                context.player1.clickPrompt('Play When Will My Life Begin?');

                context.player1.clickPrompt('Draw a card');
                context.player1.clickPrompt('Chosen character can\'t challenge');
                // Target Elsa (player2's character)
                context.player1.clickCard(context.elsaSnowQueen);

                // Pass to player2's turn
                context.player1.passAction();

                // Player2 clicks Elsa — she cannot challenge
                context.player2.clickCard(context.elsaSnowQueen);
                expect(context.player2).not.toHaveEnabledPromptButton('Challenge');
                context.player2.clickPrompt('Cancel');
            });

            it('should draw a card for the caster', function () {
                const { context } = contextRef;

                const handBefore = context.player1.hand.length;

                context.player1.clickCard(context.whenWillMyLifeBegin);
                context.player1.clickPrompt('Play When Will My Life Begin?');
                context.player1.clickPrompt('Draw a card');
                context.player1.clickPrompt('Chosen character can\'t challenge');
                context.player1.clickCard(context.elsaSnowQueen);

                // Net hand: -1 (played song) + 1 (drawn card) = 0 change
                expect(context.player1.hand.length).toBe(handBefore);
            });
        });
    });
});
