describe('Amazu\'s Inkcaster', function () {
    integration(function (contextRef) {
        // =====================================================================
        // [On the Horizon] — select a location from top 4, put in hand
        // =====================================================================
        describe('[On the Horizon] - can select a location from top 4 cards', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['amazu\'s inkcaster'],
                        deck: ['casa madrigal_courtyard', 'elsa_snow queen', 'doc_bold knight', 'pete_games referee'],
                        inkwell: 3,
                    },
                    player2: {},
                });
            });

            it('should put the selected location into hand and remaining cards on bottom of deck', function () {
                const { context } = contextRef;

                const initialDeckSize = context.player1.deck.length;
                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.amazusInkcaster);
                context.player1.clickPrompt('[On the Horizon] <EXERT>, 1 <INK_COST> — Look at the top 4 cards of your deck. You may reveal a location card and put it into your hand. Put the rest on the bottom of your deck in any order.');

                // Casa Madrigal is a location — it is selectable
                expect(context.player1).toHaveExactDisplayPromptCards({
                    selectable: [context.casaMadrigalCourtyard],
                    invalid: [context.elsaSnowQueen, context.docBoldKnight, context.peteGamesReferee],
                });

                context.player1.clickCardInDisplayCardPrompt(context.casaMadrigalCourtyard);

                // Order remaining cards and confirm
                context.player1.chooseCardOrder();

                expect(context.casaMadrigalCourtyard).toBeInZone('hand');
                expect(context.player1.hand.length).toBe(initialHandSize + 1);
                expect(context.player1.deck.length).toBe(initialDeckSize - 4 + 3);
                expect(context.amazusInkcaster.exerted).toBeTrue();
                expect(context.player1.exertedInkCount).toBe(1);
            });
        });

        // =====================================================================
        // [On the Horizon] — skip selection, all 4 cards go to bottom
        // =====================================================================
        describe('[On the Horizon] - can skip selecting (Take nothing)', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['amazu\'s inkcaster'],
                        deck: ['casa madrigal_courtyard', 'elsa_snow queen', 'doc_bold knight', 'pete_games referee'],
                        inkwell: 3,
                    },
                    player2: {},
                });
            });

            it('should put all 4 cards on the bottom of the deck when taking nothing', function () {
                const { context } = contextRef;

                const initialDeckSize = context.player1.deck.length;
                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.amazusInkcaster);
                context.player1.clickPrompt('[On the Horizon] <EXERT>, 1 <INK_COST> — Look at the top 4 cards of your deck. You may reveal a location card and put it into your hand. Put the rest on the bottom of your deck in any order.');

                context.player1.clickPrompt('Take nothing');

                // Order remaining cards and confirm
                context.player1.chooseCardOrder();

                expect(context.player1.hand.length).toBe(initialHandSize);
                expect(context.player1.deck.length).toBe(initialDeckSize);
                expect(context.amazusInkcaster.exerted).toBeTrue();
            });
        });

        // =====================================================================
        // [On the Horizon] — non-location cards are not selectable
        // =====================================================================
        describe('[On the Horizon] - non-location cards are not selectable', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['amazu\'s inkcaster'],
                        deck: ['elsa_snow queen', 'doc_bold knight', 'pete_games referee', 'stitch_carefree surfer'],
                        inkwell: 3,
                    },
                    player2: {},
                });
            });

            it('should not allow selecting non-location cards from the top 4', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.amazusInkcaster);
                context.player1.clickPrompt('[On the Horizon] <EXERT>, 1 <INK_COST> — Look at the top 4 cards of your deck. You may reveal a location card and put it into your hand. Put the rest on the bottom of your deck in any order.');

                // No selectable cards — all are characters/actions
                expect(context.player1).toHaveExactDisplayPromptCards({
                    selectable: [],
                    invalid: [context.elsaSnowQueen, context.docBoldKnight, context.peteGamesReferee, context.stitchCarefreeSurfer],
                });

                context.player1.clickPrompt('Take nothing');
                context.player1.chooseCardOrder();
            });
        });
    });
});
