describe('Taran - Pig Keeper', function() {
    integration(function(contextRef) {
        describe('Taran [FOLLOW THE PIG] Whenever this character quests, you may return a character card named Hen Wen from your discard to your hand.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['taran_pig keeper'],
                        discard: ['hen wen_prophetic pig'],
                        hand: []
                    },
                    player2: {}
                });
            });

            it('should offer to return Hen Wen from discard when Taran quests', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.taranPigKeeper);
                context.player1.clickPrompt('Quest');

                // Should offer to return Hen Wen from discard
                expect(context.player1).toBeAbleToSelect(context.henWenPropheticPig);
                expect(context.player1).toHaveEnabledPromptButton('Choose nothing');

                context.player1.clickCard(context.henWenPropheticPig);

                // Hen Wen should be in hand
                expect(context.henWenPropheticPig).toBeInZone('hand');
                expect(context.player1.hand.length).toBe(initialHandSize + 1);
            });

            it('should allow declining to return Hen Wen', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.taranPigKeeper);
                context.player1.clickPrompt('Quest');

                expect(context.player1).toHaveEnabledPromptButton('Choose nothing');
                context.player1.clickPrompt('Choose nothing');

                // Hen Wen should remain in discard
                expect(context.henWenPropheticPig).toBeInZone('discard');
            });
        });

        describe('Taran [FOLLOW THE PIG] - when Hen Wen is not in discard', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['taran_pig keeper'],
                        discard: ['elsa_snow queen']
                    },
                    player2: {}
                });
            });

            it('should not trigger if no Hen Wen card is in discard', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.taranPigKeeper);
                context.player1.clickPrompt('Quest');

                // No Hen Wen in discard - ability should not present a prompt
                expect(context.taranPigKeeper.exerted).toBeTrue();
            });
        });
    });
});
