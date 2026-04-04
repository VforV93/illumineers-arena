describe('Jiminy Cricket - Level-Headed and Wise', function() {
    integration(function(contextRef) {
        describe('[ENOUGH\'S ENOUGH] While exerted, opposing Rush characters enter play exerted', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'jiminy cricket_level-headed and wise', exerted: true }]
                    },
                    player2: {
                        hand: ['beast_snowfield troublemaker', 'elsa_snow queen']
                    }
                });
            });

            it('should cause opponent\'s Rush character to enter play exerted when Jiminy is exerted', function () {
                const { context } = contextRef;

                // Pass to opponent's turn
                context.player1.passAction();

                // Opponent plays a character with Rush
                context.player2.clickCard(context.beastSnowfieldTroublemaker);
                context.player2.clickPrompt('Play Beast');

                // Rush character should enter play exerted
                expect(context.beastSnowfieldTroublemaker).toBeInZone('character');
                expect(context.beastSnowfieldTroublemaker.exerted).toBe(true);
            });

            it('should NOT affect opponent\'s characters without Rush', function () {
                const { context } = contextRef;

                // Pass to opponent's turn
                context.player1.passAction();

                // Opponent plays a character without Rush
                context.player2.clickCard(context.elsaSnowQueen);
                context.player2.clickPrompt('Play Elsa');

                // Non-Rush character should NOT be exerted
                expect(context.elsaSnowQueen).toBeInZone('character');
                expect(context.elsaSnowQueen.exerted).toBe(false);
            });
        });

        describe('[ENOUGH\'S ENOUGH] should NOT apply when Jiminy is ready', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['jiminy cricket_level-headed and wise']
                    },
                    player2: {
                        hand: ['beast_snowfield troublemaker']
                    }
                });
            });

            it('should NOT affect opponent\'s Rush character when Jiminy is ready', function () {
                const { context } = contextRef;

                expect(context.jiminyCricketLevelheadedAndWise.exerted).toBe(false);

                // Pass to opponent's turn
                context.player1.passAction();

                // Opponent plays a Rush character
                context.player2.clickCard(context.beastSnowfieldTroublemaker);
                context.player2.clickPrompt('Play Beast');

                // Should NOT be exerted (Jiminy is ready)
                expect(context.beastSnowfieldTroublemaker).toBeInZone('character');
                expect(context.beastSnowfieldTroublemaker.exerted).toBe(false);
            });
        });
    });
});
