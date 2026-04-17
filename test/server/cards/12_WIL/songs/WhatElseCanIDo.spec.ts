describe('What Else Can I Do?', function () {
    integration(function (contextRef) {
        // =====================================================================
        // Core: deck search — pick 1 card to hand, other goes to inkwell
        // =====================================================================
        describe('when played with ink', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['what else can i do?'],
                        deck: ['elsa_snow queen', 'doc_bold knight'],
                        inkwell: 5,
                        character: ['pete_games referee']
                    },
                    player2: {}
                });
            });

            it('should put the selected card into hand and the remaining card into the inkwell exerted', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;
                const initialInkwellSize = context.player1.inkwell.length;
                const initialDeckSize = context.player1.deck.length;

                context.player1.clickCard(context.whatElseCanIDo);
                context.player1.clickPrompt('Play What Else Can I Do?');

                // Top 2 cards of the deck are shown
                expect(context.player1).toHaveExactDisplayPromptCards({
                    selectable: [context.elsaSnowQueen, context.docBoldKnight]
                });

                // Select Elsa — she goes to hand; Doc goes to inkwell
                context.player1.clickCardInDisplayCardPrompt(context.elsaSnowQueen);

                expect(context.elsaSnowQueen).toBeInZone('hand');
                expect(context.docBoldKnight).toBeInZone('inkwell');
                expect(context.docBoldKnight.exerted).toBe(true);
                expect(context.player1.hand.length).toBe(initialHandSize - 1 + 1); // -1 song played, +1 Elsa
                expect(context.player1.inkwell.length).toBe(initialInkwellSize + 1);
                expect(context.player1.deck.length).toBe(initialDeckSize - 2);
                expect(context.whatElseCanIDo).toBeInZone('discard');
            });

            it('should NOT grant Ward when played with ink (no character sang)', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.whatElseCanIDo);
                context.player1.clickPrompt('Play What Else Can I Do?');
                context.player1.clickCardInDisplayCardPrompt(context.elsaSnowQueen);

                expect(context.peteGamesReferee.hasSomeKeyword('ward')).toBeFalse();
            });
        });

        // =====================================================================
        // Ward: applies when a character sings, expires at start of next turn
        // =====================================================================
        describe('when sung by a character', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['what else can i do?'],
                        deck: ['elsa_snow queen', 'doc_bold knight'],
                        inkwell: 0,
                        character: ['stitch_carefree surfer', 'pete_games referee']
                    },
                    player2: {}
                });
            });

            it('should grant Ward to all player characters and expire at start of your next turn', function () {
                const { context } = contextRef;

                // Stitch (cost 7) meets the song cost threshold (5) — he is the only valid singer
                context.player1.clickCard(context.whatElseCanIDo);
                context.player1.clickPrompt('Play What Else Can I Do? (Sing)');

                expect(context.player1).toBeAbleToSelectExactly([context.stitchCarefreeSurfer]);
                context.player1.clickCard(context.stitchCarefreeSurfer);

                // Deck search resolves — put Elsa in hand, Doc in inkwell
                context.player1.clickCardInDisplayCardPrompt(context.elsaSnowQueen);

                expect(context.elsaSnowQueen).toBeInZone('hand');
                expect(context.docBoldKnight).toBeInZone('inkwell');

                // Stitch exerted to sing
                expect(context.stitchCarefreeSurfer.exerted).toBeTrue();

                // Both player1 characters gain Ward because a character sang the song
                expect(context.stitchCarefreeSurfer.hasSomeKeyword('ward')).toBeTrue();
                expect(context.peteGamesReferee.hasSomeKeyword('ward')).toBeTrue();

                // Pass to player2's turn — Ward should still be active
                context.player1.passAction();
                expect(context.stitchCarefreeSurfer.hasSomeKeyword('ward')).toBeTrue();
                expect(context.peteGamesReferee.hasSomeKeyword('ward')).toBeTrue();

                // After player2's turn ends, player1's next turn starts — Ward expires
                context.player2.passAction();
                expect(context.stitchCarefreeSurfer.hasSomeKeyword('ward')).toBeFalse();
                expect(context.peteGamesReferee.hasSomeKeyword('ward')).toBeFalse();
            });
        });
    });
});
