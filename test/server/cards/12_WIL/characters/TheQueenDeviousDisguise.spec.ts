describe('The Queen Devious Disguise', function () {
    integration(function (contextRef) {
        describe('[Evil Scheme] - optional draw causes opponent to gain 2 lore', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['the queen_devious disguise'],
                        deck: ['elsa_snow queen', 'doc_bold knight'],
                        inkwell: 5
                    },
                    player2: {
                        lore: 0
                    }
                });
            });

            it('should draw a card and give opponent 2 lore when triggered', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.theQueenDeviousDisguise);
                context.player1.clickPrompt('Play The Queen');

                // Optional: choose to draw
                context.player1.clickPrompt('Trigger');

                // Player1 drew a card (-1 played The Queen +1 drew = net 0)
                expect(context.player1.hand.length).toBe(initialHandSize - 1 + 1);
                // Opponent gained 2 lore
                expect(context.player2Object.lore).toBe(2);
            });

            it('should not give opponent lore when ability is passed', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.theQueenDeviousDisguise);
                context.player1.clickPrompt('Play The Queen');

                context.player1.clickPrompt('Pass');

                expect(context.player2Object.lore).toBe(0);
            });
        });

        describe('[Jealous Heart] - gets +2 Lore while opponent has more lore', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['the queen_devious disguise'],
                        lore: 0,
                        inkwell: 5
                    },
                    player2: {
                        lore: 5
                    }
                });
            });

            it('should have +2 Lore when opponent is ahead in lore', function () {
                const { context } = contextRef;

                // Opponent has 5 lore, player1 has 0 — Jealous Heart active
                // The Queen base L=1, with +2 = L=3
                expect(context.theQueenDeviousDisguise.getQuestValue()).toBe(3);
            });
        });

        describe('[Jealous Heart] - no bonus when ahead or tied', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['the queen_devious disguise'],
                        lore: 5,
                        inkwell: 5
                    },
                    player2: {
                        lore: 3
                    }
                });
            });

            it('should have base Lore when player1 is ahead', function () {
                const { context } = contextRef;

                expect(context.theQueenDeviousDisguise.getQuestValue()).toBe(1);
            });
        });
    });
});
