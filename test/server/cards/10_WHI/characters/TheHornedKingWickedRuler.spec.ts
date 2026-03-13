describe('The Horned King Wicked Ruler', function() {
    integration(function(contextRef) {
        describe('The Horned King Wicked Ruler\'s ability [ARISE!] Whenever one of your other characters is banished in a challenge, you may return that card to your hand, then choose and discard a card.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'the horned king_wicked ruler',
                            'elsa_snow queen'  // will be challenged and banished
                        ],
                        hand: ['doc_bold knight'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['stitch_carefree surfer']
                    }
                });
            });

            it('should return a banished friendly character to hand and discard a card', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                // Elsa quests to become exerted
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Quest');
                context.player1.passAction();

                // Player 2 challenges Elsa with Stitch
                context.player2.clickCard(context.stitchCarefreeSurfer);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen).toBeInZone('discard');

                // The Horned King should trigger
                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Trigger');

                // Elsa should be back in hand
                expect(context.elsaSnowQueen).toBeInZone('hand');

                // Player 1 must discard a card
                context.player1.clickCard(context.docBoldKnight);

                expect(context.docBoldKnight).toBeInZone('discard');
                // Net hand size: Elsa returns to hand, then Doc is discarded from hand
                expect(context.player1.hand.length).toBe(initialHandSize);
            });

            it('should allow declining the ability', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Quest');
                context.player1.passAction();

                context.player2.clickCard(context.stitchCarefreeSurfer);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen).toBeInZone('discard');

                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Pass');

                // Elsa should remain in discard
                expect(context.elsaSnowQueen).toBeInZone('discard');
            });
        });
    });
});
