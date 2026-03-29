describe('Magica De Spell - Shadowy and Sinister', function() {
    integration(function(contextRef) {
        describe('[DARK INCANTATION] When you play this character, you may shuffle a card from chosen player\'s discard into their deck', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['magica de spell_shadowy and sinister'],
                        discard: ['elsa_snow queen'],
                        deck: ['doc_bold knight', 'pete_games referee', 'stitch_rock star']
                    },
                    player2: {
                        discard: ['maleficent_monstrous dragon', 'ariel_adventurous collector'],
                        deck: ['basil_practiced detective', 'captain hook_forceful duelist']
                    }
                });
            });

            it('should allow shuffling a card from opponent\'s discard into their deck', function () {
                const { context } = contextRef;

                const player2DeckBefore = context.player2.deck.length;
                const player2DiscardBefore = context.player2.discard.length;

                context.player1.clickCard(context.magicaDeSpellShadowyAndSinister);
                context.player1.clickPrompt('Play Magica De Spell');

                // Should be prompted to choose which discard
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Your Discard',
                    'Opponent\'s Discard'
                ]);

                // Choose opponent's discard
                context.player1.clickPrompt('Opponent\'s Discard');

                // Select a card from the displayed opponent's discard
                context.player1.clickCardInDisplayCardPrompt(context.maleficentMonstrousDragon);

                // Card should be shuffled into opponent's deck
                expect(context.maleficentMonstrousDragon).toBeInZone('deck');
                expect(context.player2.deck.length).toBe(player2DeckBefore + 1);
                expect(context.player2.discard.length).toBe(player2DiscardBefore - 1);
            });

            it('should allow shuffling a card from own discard into own deck', function () {
                const { context } = contextRef;

                const player1DeckBefore = context.player1.deck.length;
                const player1DiscardBefore = context.player1.discard.length;

                context.player1.clickCard(context.magicaDeSpellShadowyAndSinister);
                context.player1.clickPrompt('Play Magica De Spell');

                // Choose own discard
                context.player1.clickPrompt('Your Discard');

                // Select a card from displayed own discard
                context.player1.clickCardInDisplayCardPrompt(context.elsaSnowQueen);

                // Card should be shuffled into own deck
                expect(context.elsaSnowQueen).toBeInZone('deck');
                expect(context.player1.deck.length).toBe(player1DeckBefore + 1);
                expect(context.player1.discard.length).toBe(player1DiscardBefore - 1);
            });

            it('should allow choosing no card from the selected discard', function () {
                const { context } = contextRef;

                const player2DiscardBefore = context.player2.discard.length;

                context.player1.clickCard(context.magicaDeSpellShadowyAndSinister);
                context.player1.clickPrompt('Play Magica De Spell');

                // Choose opponent's discard
                context.player1.clickPrompt('Opponent\'s Discard');

                // Choose nothing
                context.player1.clickPrompt('Take nothing');

                // Discard unchanged
                expect(context.player2.discard.length).toBe(player2DiscardBefore);

                // Card still played
                expect(context.magicaDeSpellShadowyAndSinister).toBeInZone('character');
            });
        });
    });
});
