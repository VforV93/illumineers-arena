describe('Mowgli Man Cub', function() {
    integration(function(contextRef) {
        describe('Mowgli Man Cub\'s ability [HAVE A BETTER LOOK] When you play this character, chosen opponent reveals their hand and discards a non-character card of their choice.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['mowgli_man cub']
                    },
                    player2: {
                        hand: ['fire the cannons!', 'pete_games referee', 'vision of the future']
                    }
                });
            });

            it('should make the opponent discard a non-character card of their choice', function () {
                const { context } = contextRef;
                const nonCharacterCards = context.player2.hand.filter((card) => !card.isCharacter());
                const characterCards = context.player2.hand.filter((card) => card.isCharacter());

                context.player1.clickCard(context.mowgliManCub);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Mowgli',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Mowgli');

                expect(context.mowgliManCub).toBeInZone('character');
                expect(context.player2).toHavePrompt('Choose a card to discard for Mowgli Man Cub\'s effect');
                expect(context.player2).toBeAbleToSelectExactly(nonCharacterCards);

                const discardedCard = nonCharacterCards[0];
                const remainingNonCharacter = nonCharacterCards.find((card) => card !== discardedCard);
                const remainingCharacter = characterCards[0];

                context.player2.clickCard(discardedCard);

                expect(discardedCard).toBeInZone('discard');
                if (remainingNonCharacter) {
                    expect(remainingNonCharacter).toBeInZone('hand');
                }
                if (remainingCharacter) {
                    expect(remainingCharacter).toBeInZone('hand');
                }
            });
        });
    });
});
