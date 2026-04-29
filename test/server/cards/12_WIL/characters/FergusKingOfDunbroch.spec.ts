describe('Fergus King of DunBroch', function () {
    integration(function (contextRef) {
        describe('[Bodyguard] - opponents must challenge Fergus if able', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            { card: 'fergus_king of dunbroch', exerted: true },
                            { card: 'elsa_snow queen', exerted: true }
                        ]
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should force the opponent to challenge Fergus (Bodyguard) before other characters', function () {
                const { context } = contextRef;

                context.player1.passAction();

                context.player2.clickCard(context.peteGamesReferee);
                context.player2.clickPrompt('Challenge');

                // With Bodyguard present, Elsa (also exerted) cannot be the primary target
                expect(context.player2).toBeAbleToSelect(context.fergusKingOfDunbroch);
                expect(context.player2).not.toBeAbleToSelect(context.elsaSnowQueen);
            });
        });

        describe('[Bodyguard] - can enter play exerted', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['fergus_king of dunbroch'],
                        inkwell: 3
                    },
                    player2: {}
                });
            });

            it('should offer Play Exerted option when played', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.fergusKingOfDunbroch);
                context.player1.clickPrompt('Play Fergus');

                expect(context.player1).toHaveEnabledPromptButtons(['Play Exerted', 'Play Ready']);
            });
        });
    });
});
