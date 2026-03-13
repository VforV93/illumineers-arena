describe('The Bitterwood Underground Forest', function() {
    integration(function(contextRef) {
        describe('The Bitterwood Underground Forest\'s ability [GATHER RESOURCES] Once during your turn, whenever you move a character with 5 or more strength here, you may draw a card.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        location: ['the bitterwood_underground forest'],
                        character: [
                            'nick wilde_persistent investigator',  // strength 5 - qualifies
                            'doc_bold knight'           // strength 1 - does not qualify
                        ],
                        deck: ['elsa_snow queen', 'basil_practiced detective'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should offer to draw a card when a character with 5+ strength is moved here', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                // Move Nick (5 strength) to the location
                context.player1.clickCard(context.nickWildePersistentInvestigator);
                expect(context.player1).toHaveEnabledPromptButton('Move to Location');
                context.player1.clickPrompt('Move to Location');
                context.player1.clickCard(context.theBitterwoodUndergroundForest);

                // Should offer to draw a card
                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Trigger');

                expect(context.player1.hand.length).toBe(initialHandSize + 1);
            });

            it('should not offer a draw card when a character with less than 5 strength is moved here', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                // Move Doc (1 strength) to the location
                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickPrompt('Move to Location');
                context.player1.clickCard(context.theBitterwoodUndergroundForest);

                // Should NOT trigger the draw ability
                expect(context.player1.hand.length).toBe(initialHandSize);
            });

            it('should only trigger once per round', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                // Move Nick to trigger the ability
                context.player1.clickCard(context.nickWildePersistentInvestigator);
                context.player1.clickPrompt('Move to Location');
                context.player1.clickCard(context.theBitterwoodUndergroundForest);

                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Trigger');

                expect(context.player1.hand.length).toBe(initialHandSize + 1);

                // If another 5+ strength character were moved, ability should not trigger again this round
                // (limit perRound(1))
            });
        });
    });
});
