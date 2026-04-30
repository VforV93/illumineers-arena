describe('The Queen Crown of the Council', function () {
    integration(function (contextRef) {
        describe('[GATHERER OF THE WICKED] When you play this character, look at the top 3 cards. Reveal and put The Queen characters into your hand. Put the rest on the bottom in any order.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['the queen_crown of the council'],
                        deck: [
                            'the queen_cruelest of all',
                            'elsa_snow queen',
                            'doc_bold knight',
                            'basil_practiced detective'
                        ],
                        inkwell: 10
                    },
                    player2: {}
                });
            });

            it('should put The Queen character into hand and order remaining cards at the bottom', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.theQueenCrownOfTheCouncil);
                context.player1.clickPrompt('Play The Queen');

                // Select The Queen Cruelest of All from the top 3, then confirm
                context.player1.clickCardInDisplayCardPrompt(context.theQueenCruelestOfAll);
                context.player1.clickPrompt('Done');

                // Order remaining cards (Elsa and Doc) at bottom of deck
                context.player1.chooseCardOrder();

                expect(context.theQueenCruelestOfAll).toBeInZone('hand');
                // Elsa and Doc should be in the deck (at the bottom)
                expect(context.elsaSnowQueen).toBeInZone('deck');
                expect(context.docBoldKnight).toBeInZone('deck');
                // Basil (4th card, not part of top 3) also stays in deck
                expect(context.basilPracticedDetective).toBeInZone('deck');
            });

            it('should allow taking nothing and ordering all 3 at the bottom', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.theQueenCrownOfTheCouncil);
                context.player1.clickPrompt('Play The Queen');

                // Take nothing — no Queen characters selected
                context.player1.clickPrompt('Take nothing');

                // Order remaining 3 cards at bottom
                context.player1.chooseCardOrder();

                expect(context.theQueenCruelestOfAll).toBeInZone('deck');
                expect(context.elsaSnowQueen).toBeInZone('deck');
                expect(context.docBoldKnight).toBeInZone('deck');
            });
        });
    });
});
