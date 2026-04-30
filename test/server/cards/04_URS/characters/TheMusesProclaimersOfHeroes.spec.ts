describe('The Muses Proclaimers of Heroes', function () {
    integration(function (contextRef) {
        describe('[THE GOSPEL TRUTH] Whenever you play a song, you may return chosen character with 2 or less <STRENGTH> to their player\'s hand', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['the muses_proclaimers of heroes'],
                        hand: ['a very merry unbirthday'],
                        inkwell: 1
                    },
                    player2: {
                        // elsa S:2 ≤2 targetable; yzma S:4 >2 not targetable
                        character: ['elsa_snow queen', 'yzma_scary beyond all reason'],
                        deck: ['doc_bold knight', 'pete_born to cheat']  // for unbirthday's discard effect
                    }
                });
            });

            it('should return chosen character with 2 or less strength to hand when Trigger chosen', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.aVeryMerryUnbirthday);
                context.player1.clickPrompt('Play A Very Merry Unbirthday');

                // Prompt shows ability text + [Pass] + character choices
                // Muses S:2 and Elsa S:2 are valid; Yzma S:4 is excluded
                expect(context.player1).not.toBeAbleToSelect(context.yzmaScaryBeyondAllReason);
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen).toBeInZone('hand');
                expect(context.yzmaScaryBeyondAllReason).toBeInZone('character');
            });

            it('should not return any character when Pass chosen', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.aVeryMerryUnbirthday);
                context.player1.clickPrompt('Play A Very Merry Unbirthday');

                context.player1.clickPrompt('Pass');

                expect(context.elsaSnowQueen).toBeInZone('character');
                expect(context.yzmaScaryBeyondAllReason).toBeInZone('character');
            });
        });
    });
});
