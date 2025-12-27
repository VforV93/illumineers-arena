describe('Ursula Vanessa', function() {
    integration(function(contextRef) {
        describe('Ursula Vanessa\'s ability, Singer 4 (This character counts as cost 4 to sing songs.)', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['ursula_vanessa', 'pluto_guard dog'],
                        hand: ['under the sea'],
                        inkwell: 10
                    },
                    player2: {
                        character: ['basil_practiced detective']
                    }
                });
            });

            it('should allow singing songs using Ursula as Singer 4', function () {
                const { context } = contextRef;

                // Click on Under the Sea to sing it
                context.player1.clickCard(context.underTheSea);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Under the Sea (Sing Together)',
                    'Cancel'
                ]);

                context.player1.clickPrompt('Play Under the Sea (Sing Together)');

                // Should be able to select Ursula as the singer
                expect(context.player1).toBeAbleToSelectExactly([context.ursulaVanessa, context.plutoGuardDog]);
                context.player1.clickCard(context.ursulaVanessa);
                context.player1.clickCard(context.plutoGuardDog);

                expect(context.player1).toHaveEnabledPromptButtons([
                    'Done'
                ]);
                context.player1.clickPrompt('Done');

                // Song should be played
                expect(context.underTheSea).toBeInZone('discard');
            });
        });
    });
});
