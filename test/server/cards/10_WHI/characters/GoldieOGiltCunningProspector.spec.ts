describe('Goldie O\'Gilt - Cunning Prospector', function() {
    integration(function(contextRef) {
        describe('Goldie [CLAIM JUMPER] When you play this character, chosen opponent reveals their hand and discards a location card of your choice.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['goldie o\'gilt_cunning prospector'],
                        inkwell: 6
                    },
                    player2: {
                        hand: ['elsa_snow queen', 'the bitterwood_underground forest']
                    }
                });
            });

            it('should force opponent to discard a location card from their hand when played', function () {
                const { context } = contextRef;
                const goldie = context.player1.hand[0];

                const initialP2HandSize = context.player2.hand.length;

                context.player1.clickCard(goldie);
                context.player1.clickPrompt('Play Goldie O\'Gilt');

                expect(context.player1).toHavePrompt('Opponent\'s hand');
                expect(context.player1).toHaveExactDisplayPromptCards({
                    viewOnly: [context.elsaSnowQueen, context.theBitterwoodUndergroundForest]
                });
                context.player1.clickPrompt('Done');

                expect(context.player1).toHaveExactDisplayPromptCards({
                    selectable: [context.theBitterwoodUndergroundForest],
                    invalid: [context.elsaSnowQueen]
                });
                expect(context.player2).not.toHavePrompt('Choose a card to discard for Goldie O\'Gilt Cunning Prospector\'s effect');
                context.player1.clickCardInDisplayCardPrompt(context.theBitterwoodUndergroundForest);

                // The location should be discarded
                expect(context.theBitterwoodUndergroundForest).toBeInZone('discard');
                expect(context.player2.hand.length).toBe(initialP2HandSize - 1);
            });
        });

        describe('Goldie [STRIKE GOLD] Whenever this character quests, you may put a location card from chosen player\'s discard on the bottom of their deck to gain 1 lore.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['goldie o\'gilt_cunning prospector'],
                        lore: 0
                    },
                    player2: {
                        discard: ['the bitterwood_underground forest', 'elsa_snow queen']
                    }
                });
            });

            it('should allow putting a location from any discard to bottom of deck and gain 1 lore when questing', function () {
                const { context } = contextRef;
                const goldie = context.player1.characterZone[0];

                const initialDeckSize = context.player2.deck.length;
                const initialLore = context.player1.lore;

                context.player1.clickCard(goldie);
                context.player1.clickPrompt('Quest');

                // Should offer to select a location from any player's discard
                expect(context.player1).toBeAbleToSelect(context.theBitterwoodUndergroundForest);
                expect(context.player1).toBeAbleToSelectNoneOf([context.elsaSnowQueen]);
                expect(context.player1).toHaveEnabledPromptButton('Choose nothing');

                context.player1.clickCard(context.theBitterwoodUndergroundForest);

                // Location should be on bottom of player2's deck
                expect(context.theBitterwoodUndergroundForest).toBeInZone('deck');
                expect(context.player2.deck.length).toBe(initialDeckSize + 1);

                // Player1 should gain 1 lore
                expect(context.player1.lore).toBe(initialLore + 2);
            });

            it('should allow declining the quest ability', function () {
                const { context } = contextRef;
                const goldie = context.player1.characterZone[0];

                context.player1.clickCard(goldie);
                context.player1.clickPrompt('Quest');

                expect(context.player1).toHaveEnabledPromptButton('Choose nothing');
                context.player1.clickPrompt('Choose nothing');

                // Location should remain in discard
                expect(context.theBitterwoodUndergroundForest).toBeInZone('discard');
            });
        });
    });
});
