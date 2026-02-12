describe('Gloyd Orangeboar - Fierce Competitor', function() {
    integration(function(contextRef) {
        describe('[PUMPKIN SPICE] When you play this character, each opponent loses 1 lore and you gain 1 lore.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['gloyd orangeboar_fierce competitor'],
                        deck: ['elsa_snow queen', 'doc_bold knight', 'basil_practiced detective'],
                        inkwell: 4
                    },
                    player2: {
                        character: ['pluto_guard dog'],
                        lore: 5
                    }
                });
            });

            it('should make opponent lose 1 lore and gain 1 lore when played', function () {
                const { context } = contextRef;

                const player1LoreBefore = context.player1.lore;
                const player2LoreBefore = context.player2.lore;

                context.player1.clickCard(context.gloydOrangeboarFierceCompetitor);
                context.player1.clickPrompt('Play Gloyd Orangeboar');

                expect(context.player2.lore).toBe(player2LoreBefore - 1);
                expect(context.player1.lore).toBe(player1LoreBefore + 1);
                expect(context.gloydOrangeboarFierceCompetitor).toBeInZone('character');
            });
        });
    });
});
