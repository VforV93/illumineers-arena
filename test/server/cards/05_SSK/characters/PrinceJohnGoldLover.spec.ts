describe('Prince John - Gold Lover', function() {
    integration(function(contextRef) {
        describe('[BEAUTIFUL, LOVELY TAXES] Play an item from hand or discard for free, exerted', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['prince john_gold lover'],
                        hand: ['lantern'],
                        discard: ['coconut basket']
                    },
                    player2: {}
                });
            });

            it('should allow playing an item from hand for free, exerted', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.princeJohnGoldLover);
                context.player1.clickPrompt('[BEAUTIFUL, LOVELY TAXES] <EXERT> — Play an item from your hand or discard with cost 5 or less for free, exerted.');

                // Should be prompted to choose hand or discard
                expect(context.player1).toHaveEnabledPromptButtons([
                    'From your hand',
                    'From your discard'
                ]);

                context.player1.clickPrompt('From your hand');

                // Choose item from hand
                context.player1.clickCard(context.lantern);

                // Item should be in play and exerted
                expect(context.lantern).toBeInZone('item');
                expect(context.lantern.exerted).toBe(true);

                // Prince John should be exerted (paid the cost)
                expect(context.princeJohnGoldLover.exerted).toBe(true);
            });

            it('should allow playing an item from discard for free, exerted', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.princeJohnGoldLover);
                context.player1.clickPrompt('[BEAUTIFUL, LOVELY TAXES] <EXERT> — Play an item from your hand or discard with cost 5 or less for free, exerted.');

                context.player1.clickPrompt('From your discard');

                // Choose item from discard
                context.player1.clickCard(context.coconutBasket);

                // Item should be in play and exerted
                expect(context.coconutBasket).toBeInZone('item');
                expect(context.coconutBasket.exerted).toBe(true);
            });
        });

        describe('should NOT allow playing items with cost greater than 5', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['prince john_gold lover'],
                        hand: ['lantern'],
                        discard: ['half hexwell crown']
                    },
                    player2: {}
                });
            });

            it('should only allow selecting items with cost 5 or less', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.princeJohnGoldLover);
                context.player1.clickPrompt('[BEAUTIFUL, LOVELY TAXES] <EXERT> — Play an item from your hand or discard with cost 5 or less for free, exerted.');

                // Choose from discard
                context.player1.clickPrompt('From your discard');

                // Half Hexwell Crown (cost 6) should not be selectable, so it should say no effect
                expect(context.halfHexwellCrown).toBeInZone('discard');
            });
        });
    });
});
