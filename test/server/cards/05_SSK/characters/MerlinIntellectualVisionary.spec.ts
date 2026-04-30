describe('Merlin Intellectual Visionary', function () {
    integration(function (contextRef) {
        describe('[OVERDEVELOPED BRAIN] When you play this character using Shift, you may search your deck for any card and put it into your hand.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['merlin_intellectual visionary'],
                        character: ['merlin_back from bermuda'],
                        deck: ['elsa_snow queen', 'doc_bold knight', 'basil_practiced detective'],
                        inkwell: 10
                    },
                    player2: {}
                });
            });

            it('should put a chosen card from the deck into hand when played using Shift', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.merlinIntellectualVisionary);
                context.player1.clickPrompt('Play Merlin with Shift');
                context.player1.clickCard(context.merlinBackFromBermuda);

                // Select Elsa from the deck search
                context.player1.clickCardInDisplayCardPrompt(context.elsaSnowQueen);

                expect(context.elsaSnowQueen).toBeInZone('hand');
                expect(context.player1.deck.length).toBe(2);
            });

            it('should allow taking nothing from the deck', function () {
                const { context } = contextRef;

                const deckSizeBefore = context.player1.deck.length;

                context.player1.clickCard(context.merlinIntellectualVisionary);
                context.player1.clickPrompt('Play Merlin with Shift');
                context.player1.clickCard(context.merlinBackFromBermuda);

                context.player1.clickPrompt('Take nothing');

                expect(context.player1.deck.length).toBe(deckSizeBefore);
            });
        });
    });
});
