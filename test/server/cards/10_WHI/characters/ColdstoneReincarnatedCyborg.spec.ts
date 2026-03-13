describe('Coldstone Reincarnated Cyborg', function() {
    integration(function(contextRef) {
        describe('Coldstone Reincarnated Cyborg\'s ability [THE CANTRIPS HAVE BEEN SPOKEN] When you play this character, if you have 2 or more Gargoyle character cards in your discard, gain 2 lore.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['coldstone_reincarnated cyborg'],
                        discard: ['broadway_sturdy and strong', 'bronx_ferocious beast'],  // 2 Gargoyle characters
                        lore: 0,
                        inkwell: 10
                    },
                    player2: {}
                });
            });

            it('should gain 2 lore when played with 2 or more Gargoyle characters in discard', function () {
                const { context } = contextRef;

                expect(context.player1.lore).toBe(0);

                context.player1.clickCard(context.coldstoneReincarnatedCyborg);
                context.player1.clickPrompt('Play Coldstone');

                expect(context.player1.lore).toBe(2);
            });
        });

        describe('Coldstone Reincarnated Cyborg\'s ability [THE CANTRIPS HAVE BEEN SPOKEN] - not enough Gargoyles', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['coldstone_reincarnated cyborg'],
                        discard: ['broadway_sturdy and strong'],  // only 1 Gargoyle
                        lore: 0,
                        inkwell: 10
                    },
                    player2: {}
                });
            });

            it('should not gain lore with fewer than 2 Gargoyle characters in discard', function () {
                const { context } = contextRef;

                expect(context.player1.lore).toBe(0);

                context.player1.clickCard(context.coldstoneReincarnatedCyborg);
                context.player1.clickPrompt('Play Coldstone');

                expect(context.player1.lore).toBe(0);
            });
        });
    });
});
