describe('Turbo Royal Hack', function () {
    integration(function (contextRef) {
        describe('[Rush] This character can challenge the turn they are played.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['turbo_royal hack'],
                        inkwell: 2
                    },
                    player2: {
                        character: [{ card: 'basil_practiced detective', exerted: true }]
                    }
                });
            });

            it('should be able to challenge the turn it is played', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.turboRoyalHack);
                context.player1.clickPrompt('Play Turbo');

                expect(context.turboRoyalHack).toBeInZone('character');

                context.player1.clickCard(context.turboRoyalHack);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.basilPracticedDetective);

                expect(context.turboRoyalHack).toBeInZone('character');
            });
        });

        describe('[GAME JUMP] This character also counts as being named King Candy for Shift.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['king candy_sweet abomination'],
                        character: ['turbo_royal hack'],
                        inkwell: 3
                    }
                });
            });

            it('should allow King Candy to Shift on top of Turbo', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.kingCandySweetAbomination);
                context.player1.clickPrompt('Play King Candy with Shift');
                context.player1.clickCard(context.turboRoyalHack);

                expect(context.kingCandySweetAbomination).toBeInZone('character');
                expect(context.turboRoyalHack).toBeInZone('shift');
            });
        });
    });
});
