describe('Milo Thatch King of Atlantis', function () {
    integration(function (contextRef) {
        describe('[TAKE THEM BY SURPRISE] When this character is banished, return all opposing characters to their players\' hands', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        // Milo W:4; Bruno S:4 = W:4 → Milo banished
                        character: [{ card: 'milo thatch_king of atlantis', exerted: true }]
                    },
                    player2: {
                        // Bruno S:4, W:5; Milo S:4 < W:5 → Bruno survives with 4 damage
                        character: ['bruno madrigal_out of the shadows', 'elsa_snow queen']
                    }
                });
            });

            it('should return all opposing characters to hand when banished', function () {
                const { context } = contextRef;

                context.player1.passAction();

                context.player2.clickCard(context.brunoMadrigalOutOfTheShadows);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.miloThatchKingOfAtlantis);

                expect(context.miloThatchKingOfAtlantis).toBeInZone('discard');
                // All player2 characters returned to hand (non-optional, no Trigger/Pass)
                expect(context.brunoMadrigalOutOfTheShadows).toBeInZone('hand');
                expect(context.elsaSnowQueen).toBeInZone('hand');
            });
        });
    });
});
