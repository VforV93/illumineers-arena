describe('Look at This Family', function () {
    integration(function (contextRef) {
        describe('Look at top 5 cards, put up to 2 characters into hand', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['look at this family'],
                        deck: ['elsa_snow queen', 'pete_born to cheat', 'yzma_scary beyond all reason', 'doc_bold knight', 'dragon fire'],
                        inkwell: 7
                    },
                    player2: {}
                });
            });

            it('should put up to 2 character cards from top 5 into hand', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;
                const initialDeckSize = context.player1.deck.length;

                context.player1.clickCard(context.lookAtThisFamily);
                context.player1.clickPrompt('Play Look at This Family');

                // 4 characters + 1 action visible; select 2 characters
                expect(context.player1).toHaveExactDisplayPromptCards({
                    selectable: [context.elsaSnowQueen, context.peteBornToCheat, context.yzmaScaryBeyondAllReason, context.docBoldKnight],
                    invalid: [context.dragonFire]
                });

                context.player1.clickCardInDisplayCardPrompt(context.elsaSnowQueen);
                context.player1.clickCardInDisplayCardPrompt(context.peteBornToCheat);
                context.player1.clickPrompt('Done');
                context.player1.chooseCardOrder();

                expect(context.elsaSnowQueen).toBeInZone('hand');
                expect(context.peteBornToCheat).toBeInZone('hand');
                expect(context.player1.hand.length).toBe(initialHandSize + 1); // -1 played +2 added
                expect(context.player1.deck.length).toBe(initialDeckSize - 2);
            });

            it('should allow taking 0 cards and returning all to deck', function () {
                const { context } = contextRef;

                const initialDeckSize = context.player1.deck.length;

                context.player1.clickCard(context.lookAtThisFamily);
                context.player1.clickPrompt('Play Look at This Family');

                context.player1.clickPrompt('Take nothing');

                expect(context.player1.deck.length).toBe(initialDeckSize);
            });
        });
    });
});
