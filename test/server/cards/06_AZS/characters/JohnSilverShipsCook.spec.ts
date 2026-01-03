describe('John Silver\'s Ships Cook', function() {
    integration(function(contextRef) {
        describe('John Silver\'s Ships Cook\'s ability, when you play this character, chosen character can\'t challenge during their next turn', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['elsa_snow queen'],
                        hand: ['john silver_ship\'s cook']
                    },
                    player2: {
                        character: [{ card: 'doc_bold knight', exerted: true }, 'elsa_the fifth spirit']
                    }
                });
            });

            it('should be able to use the ability by targeting opposing character', function () {
                const { context } = contextRef;

                // Play John Silver and target opposing character
                context.player1.clickCard(context.johnSilverShipsCook);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play John Silver',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play John Silver');
                expect(context.johnSilverShipsCook).toBeInZone('character');

                // Should be able to target any character
                expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen, context.johnSilverShipsCook, context.docBoldKnight, context.elsaTheFifthSpirit]);
                context.player1.clickCard(context.docBoldKnight);

                // Quest with Elsa Snow Queen
                context.player1.clickCard(context.elsaSnowQueen);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Quest',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Quest');

                // Pass the turn
                context.player1.passAction();

                // Check that Basil cannot challenge
                context.player2.clickCard(context.docBoldKnight);
                expect(context.player2).not.toHaveEnabledPromptButtons([
                    'Challenge'
                ]);
            });

            it('should not be able to use the ability by targeting friendly character', function () {
                const { context } = contextRef;

                // Play John Silver and target friendly character
                context.player1.clickCard(context.johnSilverShipsCook);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play John Silver',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play John Silver');

                // Target Elsa Snow Queen (friendly character)
                context.player1.clickCard(context.elsaSnowQueen);

                // Check that Elsa can still challenge on this turn (effect applies next turn)
                context.player1.clickCard(context.elsaSnowQueen);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Challenge',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Challenge');
                expect(context.player1).toBeAbleToSelectExactly([context.docBoldKnight]);
                context.player1.clickCard(context.docBoldKnight);

                // Pass the turn
                context.player1.passAction();

                // Quest with Basil
                context.player2.clickCard(context.docBoldKnight);
                expect(context.player2).toHaveEnabledPromptButtons([
                    'Challenge',
                    'Quest',
                    'Cancel'
                ]);
                context.player2.clickPrompt('Quest');

                // Pass the turn back to player1
                context.player2.passAction();

                // Check that Elsa Snow Queen cannot challenge (effect from John Silver)
                context.player1.clickCard(context.elsaSnowQueen);
                expect(context.player1).not.toHaveEnabledPromptButtons([
                    'Challenge',
                ]);
                context.player1.clickPrompt('Cancel');

                // Check that John Silver can challenge
                context.player1.clickCard(context.johnSilverShipsCook);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Challenge',
                    'Quest',
                    'Cancel'
                ]);
            });
        });
    });
});
