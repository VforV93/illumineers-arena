describe('Magica De Spell Conniving Sorceress', function() {
    integration(function(contextRef) {
        describe('Magica De Spell Conniving Sorceress\'s ability [SHADOW\'S GRASP] When you play this character using Shift, you may draw 4 cards.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['magica de spell_conniving sorceress'],
                        character: ['magica de spell_ambitious witch'],  // lower-cost Magica to shift onto
                        deck: ['elsa_snow queen', 'doc_bold knight', 'stitch_carefree surfer', 'pete_games referee', 'basil_practiced detective'],
                        inkwell: 7
                    },
                    player2: {}
                });
            });

            it('should offer to draw 4 cards when played using Shift', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;
                const initialDeckSize = context.player1.deck.length;

                // Play via Shift onto the existing Magica
                context.player1.clickCard(context.magicaDeSpellConnivingSorceress);
                context.player1.clickPrompt('Play Magica De Spell with Shift');
                context.player1.clickCard(context.magicaDeSpellAmbitiousWitch);

                // Should offer to draw 4 cards
                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Trigger');

                // Hand: -1 (played Magica) +4 (draw) = initialHandSize + 3
                expect(context.player1.hand.length).toBe(initialHandSize - 1 + 4);
                expect(context.player1.deck.length).toBe(initialDeckSize - 4);
            });

            it('should allow declining to draw when played via Shift', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.magicaDeSpellConnivingSorceress);
                context.player1.clickPrompt('Play Magica De Spell with Shift');
                context.player1.clickCard(context.magicaDeSpellAmbitiousWitch);

                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Pass');

                // No cards drawn
                expect(context.player1.hand.length).toBe(initialHandSize - 1);
            });
        });

        describe('Magica De Spell Conniving Sorceress\'s ability - played without Shift', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['magica de spell_conniving sorceress'],
                        deck: ['elsa_snow queen', 'doc_bold knight', 'stitch_carefree surfer', 'pete_games referee'],
                        inkwell: 10
                    },
                    player2: {}
                });
            });

            it('should not offer to draw 4 cards when played normally without Shift', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.magicaDeSpellConnivingSorceress);
                context.player1.clickPrompt('Play Magica De Spell');

                // Ability should not trigger - no prompt should appear
                expect(context.magicaDeSpellConnivingSorceress).toBeInZone('character');
                // Hand size: -1 (played Magica) = initialHandSize - 1
                expect(context.player1.hand.length).toBe(initialHandSize - 1);
            });
        });
    });
});
