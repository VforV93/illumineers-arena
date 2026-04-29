describe('Seldom All They Seem', function () {
    integration(function (contextRef) {
        describe('[SELDOM ALL THEY SEEM] chosen character gets -3 this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['seldom all they seem'],
                        inkwell: 2
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should reduce chosen character strength by 3 this turn', function () {
                const { context } = contextRef;

                const strengthBefore = context.peteGamesReferee.getStrength();

                context.player1.clickCard(context.seldomAllTheySeem);
                context.player1.clickPrompt('Play Seldom All They Seem');
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.peteGamesReferee.getStrength()).toBe(strengthBefore - 3);
                expect(context.seldomAllTheySeem).toBeInZone('discard');
            });

            it('should restore strength at end of turn', function () {
                const { context } = contextRef;

                const strengthBefore = context.peteGamesReferee.getStrength();

                context.player1.clickCard(context.seldomAllTheySeem);
                context.player1.clickPrompt('Play Seldom All They Seem');
                context.player1.clickCard(context.peteGamesReferee);

                context.player1.passAction();

                expect(context.peteGamesReferee.getStrength()).toBe(strengthBefore);
            });
        });

        describe('can be sung for free by a character with cost >= 2', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['seldom all they seem'],
                        character: ['elsa_snow queen']  // cost 3
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should be singable by exerting a character with cost >= 2', function () {
                const { context } = contextRef;

                const strengthBefore = context.peteGamesReferee.getStrength();

                context.player1.clickCard(context.seldomAllTheySeem);
                context.player1.clickPrompt('Play Seldom All They Seem (Sing)');
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.peteGamesReferee.getStrength()).toBe(strengthBefore - 3);
                expect(context.elsaSnowQueen.exerted).toBe(true);
            });
        });
    });
});
