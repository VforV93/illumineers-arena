describe('Prince Naveen Ukulele Player', function () {
    integration(function (contextRef) {
        describe('[IT\'S BEAUTIFUL, NO?] When you play this character, you may play a song with cost 6 or less for free.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['prince naveen_ukulele player', 'one jump ahead'],
                        deck: ['doc_bold knight', 'elsa_snow queen', 'basil_practiced detective', 'pete_born to cheat'],
                        inkwell: 4
                    },
                    player2: {}
                });
            });

            it('should play a song for free when Naveen is played', function () {
                const { context } = contextRef;

                const deckSizeBefore = context.player1.deck.length;

                context.player1.clickCard(context.princeNaveenUkulelePlayer);
                context.player1.clickPrompt('Play Prince Naveen');

                // Select One Jump Ahead (song, cost 2) to play for free
                expect(context.player1).toBeAbleToSelectExactly([context.oneJumpAhead]);
                context.player1.clickCard(context.oneJumpAhead);

                // One Jump Ahead: put top card of deck into inkwell exerted
                expect(context.oneJumpAhead).toBeInZone('discard');
                expect(context.docBoldKnight).toBeInZone('inkwell');
                expect(context.player1.deck.length).toBe(deckSizeBefore - 1);
            });

            it('should allow choosing nothing', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.princeNaveenUkulelePlayer);
                context.player1.clickPrompt('Play Prince Naveen');

                context.player1.clickPrompt('Choose nothing');

                expect(context.oneJumpAhead).toBeInZone('hand');
            });
        });
    });
});
