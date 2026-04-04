describe('Fred - Giant-Sized', function() {
    integration(function(contextRef) {
        describe('[I LIKE WHERE THIS IS HEADING] Whenever this character quests, reveal Floodborn character from deck', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['fred_giant-sized'],
                        deck: ['doc_bold knight', 'elsa_snow queen', 'stitch_rock star', 'basil_practiced detective']
                    },
                    player2: {}
                });
            });

            it('should find a Floodborn character and put it into hand, then shuffle deck', function () {
                const { context } = contextRef;

                const player1HandBefore = context.player1.hand.length;

                // Quest with Fred
                context.player1.clickCard(context.fredGiantsized);
                context.player1.clickPrompt('Quest');

                // Stitch Rock Star is Floodborn — should be selectable
                context.player1.clickCardInDisplayCardPrompt(context.stitchRockStar);

                // Stitch should be in hand
                expect(context.stitchRockStar).toBeInZone('hand');
                expect(context.player1.hand.length).toBe(player1HandBefore + 1);
            });
        });

        describe('when no Floodborn character in deck', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['fred_giant-sized'],
                        deck: ['doc_bold knight', 'elsa_snow queen', 'basil_practiced detective']
                    },
                    player2: {}
                });
            });

            it('should reveal entire deck and shuffle with no card found', function () {
                const { context } = contextRef;

                const player1HandBefore = context.player1.hand.length;

                // Quest with Fred
                context.player1.clickCard(context.fredGiantsized);
                context.player1.clickPrompt('Quest');

                // No Floodborn characters — confirm with Done
                context.player1.clickPrompt('Done');

                // Hand should not have changed
                expect(context.player1.hand.length).toBe(player1HandBefore);
            });
        });
    });
});
