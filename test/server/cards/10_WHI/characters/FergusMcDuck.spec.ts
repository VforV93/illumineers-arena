describe('Fergus McDuck', function() {
    integration(function(contextRef) {
        describe('Fergus McDuck\'s ability, when you play this character, chosen character of yours gains Ward until the start of your next turn', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['elsa_snow queen', 'doc_bold knight'],
                        hand: ['fergus mcduck_scrooges father']
                    },
                    player2: {
                        character: ['basil_practiced detective'],
                        hand: ['fire the cannons!', 'strength of a raging fire']
                    }
                });
            });

            it('should be able to use the ability when played', function () {
                const { context } = contextRef;

                // Elsa Snow Queen should not have Ward
                expect(context.elsaSnowQueen.hasSomeKeyword('ward')).toBeFalse();

                // Play Fergus McDuck
                context.player1.clickCard(context.fergusMcduckScroogesFather);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Fergus McDuck',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Fergus McDuck');
                expect(context.fergusMcduckScroogesFather).toBeInZone('character');

                // Should be able to target all player1's characters
                expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen, context.docBoldKnight, context.fergusMcduckScroogesFather]);
                context.player1.clickCard(context.elsaSnowQueen);
                expect(context.elsaSnowQueen.hasSomeKeyword('ward')).toBeTrue();

                // Pass the turn
                context.player1.passAction();

                // Player2 tries to use Fire the Cannons! but cannot target Elsa (has Ward)
                context.player2.clickCard(context['fireTheCannons!']);
                expect(context.player2).toHaveEnabledPromptButtons([
                    'Play Fire the Cannons!',
                    'Cancel'
                ]);
                context.player2.clickPrompt('Play Fire the Cannons!');

                // Elsa has Ward, so should not be targetable by opponent
                expect(context.player2).toBeAbleToSelectNoneOf([context.elsaSnowQueen]);
                expect(context.player2).toBeAbleToSelectAllOf([context.docBoldKnight, context.fergusMcduckScroogesFather]);
                context.player2.clickCard(context.docBoldKnight);

                // Pass back to player1
                context.player2.passAction();

                // Elsa should not have Ward anymore
                expect(context.elsaSnowQueen.hasSomeKeyword('ward')).toBeFalse();
            });
        });
    });
});

