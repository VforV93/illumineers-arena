describe('Stitch - Experiment 626', function() {
    integration(function(contextRef) {
        describe('[SO NAUGHTY] When played, opponent puts top card of deck into inkwell exerted', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['stitch_experiment 626']
                    },
                    player2: {
                        deck: ['maleficent_monstrous dragon', 'elsa_snow queen', 'doc_bold knight']
                    }
                });
            });

            it('should put the top card of opponent\'s deck into their inkwell exerted', function () {
                const { context } = contextRef;

                const player2InkwellBefore = context.player2.inkwell.length;
                const player2DeckBefore = context.player2.deck.length;

                context.player1.clickCard(context.stitchExperiment626);
                context.player1.clickPrompt('Play Stitch');

                // Stitch should be in play
                expect(context.stitchExperiment626).toBeInZone('character');

                // Opponent's top card should be in inkwell and exerted
                expect(context.maleficentMonstrousDragon).toBeInZone('inkwell');
                expect(context.maleficentMonstrousDragon.exerted).toBe(true);
                expect(context.player2.inkwell.length).toBe(player2InkwellBefore + 1);
                expect(context.player2.deck.length).toBe(player2DeckBefore - 1);
            });
        });

        describe('[STEALTH MODE] Play from discard at start of turn by discarding an inkable card', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        discard: ['stitch_experiment 626'],
                        hand: ['elsa_snow queen', 'ariel_adventurous collector'],
                        deck: ['doc_bold knight', 'basil_practiced detective']
                    },
                    player2: {
                        deck: ['maleficent_monstrous dragon', 'pete_games referee', 'captain hook_forceful duelist']
                    }
                });
            });

            it('should allow playing from discard by discarding an inkable card', function () {
                const { context } = contextRef;

                // Pass both players to advance to player1's next turn
                context.player1.passAction();
                context.player2.passAction();

                // STEALTH MODE should trigger at start of turn
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Trigger',
                    'Pass'
                ]);

                context.player1.clickPrompt('Trigger');

                // Should be prompted to discard an inkable card as cost
                // Elsa is inkable, Ariel is inkable
                context.player1.clickCard(context.elsaSnowQueen);

                // Stitch should be in play and exerted
                expect(context.stitchExperiment626).toBeInZone('character');
                expect(context.stitchExperiment626.exerted).toBe(true);

                // Elsa should be in discard (was discarded as cost)
                expect(context.elsaSnowQueen).toBeInZone('discard');
            });

            it('should allow declining the optional ability', function () {
                const { context } = contextRef;

                // Pass both players to advance to player1's next turn
                context.player1.passAction();
                context.player2.passAction();

                // Decline STEALTH MODE
                context.player1.clickPrompt('Pass');

                // Stitch should still be in discard
                expect(context.stitchExperiment626).toBeInZone('discard');
            });
        });
    });
});
