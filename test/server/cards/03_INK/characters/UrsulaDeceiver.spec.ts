describe('Ursula Deceiver', function() {
    integration(function(contextRef) {
        describe('Ursula Deceiver\'s ability [YOU\'LL NEVER EVEN MISS IT] When you play this character, chosen opponent reveals their hand and discards a song card of your choice.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['ursula_deceiver']
                    },
                    player2: {
                        hand: ['dig a little deeper', 'one jump ahead', 'fire the cannons!']
                    }
                });
            });

            it('should let you choose and discard a song from the opponent hand', function () {
                const { context } = contextRef;
                const songsInHand = context.player2.hand.filter((card) => card.isSong());
                const nonSongsInHand = context.player2.hand.filter((card) => !card.isSong());

                context.player1.clickCard(context.ursulaDeceiver);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Ursula',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Ursula');

                expect(context.ursulaDeceiver).toBeInZone('character');
                expect(context.player1).toHaveExactDisplayPromptCards({
                    selectable: songsInHand,
                    invalid: nonSongsInHand
                });

                const chosenSong = songsInHand[0];
                const remainingSong = songsInHand.find((card) => card !== chosenSong);
                const remainingNonSong = nonSongsInHand[0];

                context.player1.clickCardInDisplayCardPrompt(chosenSong);

                expect(chosenSong).toBeInZone('discard');
                if (remainingSong) {
                    expect(remainingSong).toBeInZone('hand');
                }
                if (remainingNonSong) {
                    expect(remainingNonSong).toBeInZone('hand');
                }
            });
        });
    });
});
