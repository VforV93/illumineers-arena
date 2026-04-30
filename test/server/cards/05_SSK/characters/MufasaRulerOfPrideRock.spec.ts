describe('Mufasa Ruler of Pride Rock', function () {
    integration(function (contextRef) {
        describe('[A DELICATE BALANCE] When you play this character, exert all cards in your inkwell, then return 2 cards at random from your inkwell to your hand.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['mufasa_ruler of pride rock'],
                        inkwell: 10
                    },
                    player2: {}
                });
            });

            it('should exert all inkwell cards then return 2 at random to hand', function () {
                const { context } = contextRef;

                const inkBefore = context.player1.inkwell.length;

                context.player1.clickCard(context.mufasaRulerOfPrideRock);
                context.player1.clickPrompt('Play Mufasa');

                // All 10 inkwell cards exerted (8 for cost + 2 from ability), then 2 returned to hand
                expect(context.player1.inkwell.length).toBe(inkBefore - 2);
                // All remaining inkwell cards are exerted
                expect(context.player1.exertedInkCount).toBe(context.player1.inkwell.length);
            });
        });

        describe('[EVERYTHING THE LIGHT TOUCHES] Whenever this character quests, ready all cards in your inkwell.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['mufasa_ruler of pride rock'],
                        inkwell: [
                            { card: 'elsa_snow queen', exerted: true },
                            { card: 'doc_bold knight', exerted: true }
                        ]
                    },
                    player2: {}
                });
            });

            it('should ready all inkwell cards when questing', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.mufasaRulerOfPrideRock);
                context.player1.clickPrompt('Quest');

                expect(context.player1.exertedInkCount).toBe(0);
            });
        });
    });
});
