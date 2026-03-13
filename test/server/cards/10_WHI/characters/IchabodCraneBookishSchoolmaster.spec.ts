describe('Ichabod Crane Bookish Schoolmaster', function() {
    integration(function(contextRef) {
        describe('Ichabod Crane Bookish Schoolmaster\'s ability [WELL-READ] Whenever this character quests, if you\'ve played a character with cost 5 or more this turn, put the top card of your deck into your inkwell.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['stitch_carefree surfer'],  // cost 7
                        character: ['ichabod crane_bookish schoolmaster'],
                        deck: ['elsa_snow queen', 'doc_bold knight'],
                        inkwell: 10
                    },
                    player2: {}
                });
            });

            it('should put top card of deck into inkwell when questing after playing a cost 5+ character this turn', function () {
                const { context } = contextRef;

                const initialInkwellSize = context.player1.inkwell.length;
                const initialDeckSize = context.player1.deck.length;

                // Play a cost 5+ character first
                context.player1.clickCard(context.stitchCarefreeSurfer);
                context.player1.clickPrompt('Play Stitch');

                // Then quest with Ichabod
                context.player1.clickCard(context.ichabodCraneBookishSchoolmaster);
                context.player1.clickPrompt('Quest');

                // Top card of deck should be inkwelled
                expect(context.player1.inkwell.length).toBe(initialInkwellSize + 1);
                expect(context.player1.deck.length).toBe(initialDeckSize - 1);
            });
        });

        describe('Ichabod Crane Bookish Schoolmaster [WELL-READ] - no cost 5+ character played', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['doc_bold knight'],  // cost 2, not 5+
                        character: ['ichabod crane_bookish schoolmaster'],
                        deck: ['elsa_snow queen', 'stitch_carefree surfer'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should not inkwell top card when no cost 5+ character was played this turn', function () {
                const { context } = contextRef;

                const initialInkwellSize = context.player1.inkwell.length;
                const initialDeckSize = context.player1.deck.length;

                // Play a low-cost character
                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickPrompt('Play Doc');
                context.player1.clickPrompt('Pass');

                // Quest with Ichabod
                context.player1.clickCard(context.ichabodCraneBookishSchoolmaster);
                context.player1.clickPrompt('Quest');

                // Top card should NOT be inkwelled from the ability
                // (inkwell increased only by playing Doc = 2 ink used)
                expect(context.player1.deck.length).toBe(initialDeckSize);
            });
        });
    });
});
