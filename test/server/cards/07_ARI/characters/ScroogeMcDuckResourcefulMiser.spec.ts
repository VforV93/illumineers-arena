describe('Scrooge McDuck - Resourceful Miser', function() {
    integration(function(contextRef) {
        describe('[FORTUNE HUNTER] Look at top 4, reveal an item, put into hand, rest on bottom', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['scrooge mcduck_resourceful miser'],
                        deck: ['lantern', 'elsa_snow queen', 'coconut basket', 'doc_bold knight', 'basil_practiced detective']
                    },
                    player2: {}
                });
            });

            it('should allow revealing an item card from the top 4 and putting it into hand', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.scroogeMcduckResourcefulMiser);
                context.player1.clickPrompt('Play Scrooge McDuck');

                // Should see items from top 4: Lantern and Coconut Basket are selectable
                context.player1.clickCardInDisplayCardPrompt(context.lantern);

                // Accept the ordering of remaining cards on bottom
                context.player1.chooseCardOrder();

                // Lantern should be in hand
                expect(context.lantern).toBeInZone('hand');
            });

            it('should allow taking nothing', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.scroogeMcduckResourcefulMiser);
                context.player1.clickPrompt('Play Scrooge McDuck');

                // Choose nothing
                context.player1.clickPrompt('Take nothing');

                // Accept the ordering of remaining cards
                context.player1.chooseCardOrder();

                // No item should have been taken
                expect(context.lantern).toBeInZone('deck');
            });
        });
    });
});
