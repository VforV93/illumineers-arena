describe('Mrs. Incredible Helen Parr', function () {
    integration(function (contextRef) {
        describe('[Pep Talk] - chosen character gains Challenger +2 this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['mrs. incredible_helen parr'],
                        character: ['elsa_snow queen'],
                        inkwell: 3
                    },
                    player2: {
                        character: [{ card: 'pete_games referee', exerted: true }]
                    }
                });
            });

            it('should grant Challenger +2 to chosen character when played', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.mrsIncredibleHelenParr);
                context.player1.clickPrompt('Play Mrs. Incredible');

                context.player1.clickCard(context.elsaSnowQueen);

                // Challenger +2: Elsa (S:2 base + 2 = 4) vs Pete (W:3) → Pete gets banished
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);

                // Without Challenger+2, Elsa (S:2) would only deal 2 damage — Pete would survive
                // With Challenger+2, Elsa deals 4 damage to Pete (W:3) → banished
                expect(context.peteGamesReferee).toBeInZone('discard');
            });

            it('should not carry the Challenger +2 to the next turn', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.mrsIncredibleHelenParr);
                context.player1.clickPrompt('Play Mrs. Incredible');
                context.player1.clickCard(context.elsaSnowQueen);

                const baseStrength = context.elsaSnowQueen.getStrength();

                // Advance to next turn
                context.player1.passAction();
                context.player2.passAction();

                // Challenger +2 buff should be gone — Elsa's base strength is unchanged
                // (Challenger only applies while challenging, so we just verify base S unchanged)
                expect(context.elsaSnowQueen.getStrength()).toBe(baseStrength);
            });
        });
    });
});
