describe('Card Advantage', function () {
    integration(function (contextRef) {
        // =====================================================================
        // Happy path — opposing character banished in challenge → draw 2
        // =====================================================================
        describe('when an opposing character was banished in a challenge this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['card advantage'],
                        character: ['mr. incredible_taking out the trash'],
                        deck: ['doc_bold knight', 'pete_games referee', 'stitch_carefree surfer'],
                        inkwell: 5,
                    },
                    player2: {
                        character: [{ card: 'elsa_snow queen', exerted: true }],
                    },
                });
            });

            it('should draw 2 cards', function () {
                const { context } = contextRef;

                // Challenge: Mr. Incredible (S:4) vs Elsa (W:3) — Elsa banished
                context.player1.clickCard(context.mrIncredibleTakingOutTheTrash);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.elsaSnowQueen);
                expect(context.elsaSnowQueen).toBeInZone('discard');

                const handSizeBeforePlaying = context.player1.hand.length;

                // Play Card Advantage — condition met, draws 2
                context.player1.clickCard(context.cardAdvantage);
                context.player1.clickPrompt('Play Card Advantage');

                // -1 for playing the action, +2 drawn
                expect(context.player1.hand.length).toBe(handSizeBeforePlaying - 1 + 2);
                expect(context.cardAdvantage).toBeInZone('discard');
            });
        });

        // =====================================================================
        // Condition not met — no opposing character banished in challenge → no draw
        // =====================================================================
        describe('when no opposing character was banished in a challenge this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['card advantage'],
                        deck: ['doc_bold knight', 'pete_games referee'],
                        inkwell: 5,
                    },
                    player2: {},
                });
            });

            it('should not draw any cards', function () {
                const { context } = contextRef;

                const handSizeBeforePlaying = context.player1.hand.length;

                context.player1.clickCard(context.cardAdvantage);
                context.player1.clickPrompt('Play Card Advantage');

                // -1 for playing the action, no draw
                expect(context.player1.hand.length).toBe(handSizeBeforePlaying - 1);
                expect(context.cardAdvantage).toBeInZone('discard');
            });
        });

        // =====================================================================
        // Own character banished in challenge does not trigger draw
        // =====================================================================
        describe('when own character (not opposing) was banished in a challenge this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['card advantage'],
                        character: ['doc_bold knight'],
                        deck: ['stitch_carefree surfer', 'basil_practiced detective'],
                        inkwell: 5,
                    },
                    player2: {
                        character: [{ card: 'pete_games referee', exerted: true }],
                    },
                });
            });

            it('should not draw cards when only own character was banished in a challenge', function () {
                const { context } = contextRef;

                // Doc (S:2, W:2) challenges Pete (S:3, W:3) — Doc banished (own character, not opposing)
                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);
                expect(context.docBoldKnight).toBeInZone('discard');

                const handSizeBeforePlaying = context.player1.hand.length;

                context.player1.clickCard(context.cardAdvantage);
                context.player1.clickPrompt('Play Card Advantage');

                // -1 for playing, no draw (only own character was banished)
                expect(context.player1.hand.length).toBe(handSizeBeforePlaying - 1);
                expect(context.cardAdvantage).toBeInZone('discard');
            });
        });
    });
});
