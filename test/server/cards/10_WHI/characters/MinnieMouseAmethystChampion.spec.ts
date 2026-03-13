describe('Minnie Mouse Amethyst Champion', function() {
    integration(function(contextRef) {
        describe('Minnie Mouse Amethyst Champion\'s ability [MYSTICAL BALANCE] Whenever one of your other Amethyst characters is banished in a challenge, you may draw a card.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'minnie mouse_amethyst champion',
                            'elsa_snow queen'  // Amethyst character, will be challenged
                        ],
                        inkwell: 5
                    },
                    player2: {
                        character: [{ card: 'stitch_carefree surfer', exerted: false }]
                    }
                });
            });

            it('should offer to draw a card when a friendly Amethyst character is banished in a challenge', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                // Elsa quests to become exerted
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Quest');
                context.player1.passAction();

                // Player 2 challenges Elsa with Stitch (Stitch has much more strength/willpower)
                context.player2.clickCard(context.stitchCarefreeSurfer);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.elsaSnowQueen);

                // Elsa should be banished (Stitch has higher strength than Elsa's willpower)
                expect(context.elsaSnowQueen).toBeInZone('discard');

                // Minnie should trigger and offer to draw
                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Trigger');

                expect(context.player1.hand.length).toBe(initialHandSize + 1);
            });

            it('should allow declining to draw when ability triggers', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Quest');
                context.player1.passAction();

                context.player2.clickCard(context.stitchCarefreeSurfer);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen).toBeInZone('discard');

                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Pass');

                expect(context.player1.hand.length).toBe(initialHandSize);
            });
        });
    });
});
