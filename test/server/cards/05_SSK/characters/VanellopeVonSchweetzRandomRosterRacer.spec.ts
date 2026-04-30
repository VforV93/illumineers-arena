describe('Vanellope Von Schweetz Random Roster Racer', function () {
    integration(function (contextRef) {
        describe('[Rush] This character can challenge the turn they are played.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['vanellope von schweetz_random roster racer'],
                        inkwell: 4
                    },
                    player2: {
                        character: [{ card: 'basil_practiced detective', exerted: true }]
                    }
                });
            });

            it('should be able to challenge the turn it is played', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.vanellopeVonSchweetzRandomRosterRacer);
                context.player1.clickPrompt('Play Vanellope Von Schweetz');

                expect(context.vanellopeVonSchweetzRandomRosterRacer).toBeInZone('character');

                context.player1.clickCard(context.vanellopeVonSchweetzRandomRosterRacer);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.basilPracticedDetective);

                expect(context.vanellopeVonSchweetzRandomRosterRacer).toBeInZone('character');
            });
        });

        describe('[PIXLEXIA] When you play this character, she gains Evasive until the start of your next turn.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['vanellope von schweetz_random roster racer'],
                        inkwell: 4
                    }
                });
            });

            it('should gain Evasive when played', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.vanellopeVonSchweetzRandomRosterRacer);
                context.player1.clickPrompt('Play Vanellope Von Schweetz');

                expect(context.vanellopeVonSchweetzRandomRosterRacer.hasSomeKeyword('evasive')).toBeTrue();
            });

            it('should lose Evasive at start of next turn', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.vanellopeVonSchweetzRandomRosterRacer);
                context.player1.clickPrompt('Play Vanellope Von Schweetz');

                expect(context.vanellopeVonSchweetzRandomRosterRacer.hasSomeKeyword('evasive')).toBeTrue();

                context.player1.passAction();
                context.player2.passAction();

                expect(context.vanellopeVonSchweetzRandomRosterRacer.hasSomeKeyword('evasive')).toBeFalse();
            });
        });
    });
});
