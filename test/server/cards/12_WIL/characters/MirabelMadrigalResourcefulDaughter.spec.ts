describe('Mirabel Madrigal Resourceful Daughter', function () {
    integration(function (contextRef) {
        describe('[This Will Help] - removes up to 2 damage when played', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['mirabel madrigal_resourceful daughter'],
                        character: [{ card: 'elsa_snow queen', damage: 2 }],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should remove 2 damage from chosen character when played', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.mirabelMadrigalResourcefulDaughter);
                context.player1.clickPrompt('Play Mirabel Madrigal');

                context.player1.setDistributeHealingPromptState(new Map([
                    [context.elsaSnowQueen, 2]
                ]));

                expect(context.elsaSnowQueen.damage).toBe(0);
            });

            it('should allow removing only 1 of 2 available damage', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.mirabelMadrigalResourcefulDaughter);
                context.player1.clickPrompt('Play Mirabel Madrigal');

                context.player1.setDistributeHealingPromptState(new Map([
                    [context.elsaSnowQueen, 1]
                ]));

                expect(context.elsaSnowQueen.damage).toBe(1);
            });
        });

        describe('[This Will Help] - removes damage from an opposing character', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['mirabel madrigal_resourceful daughter'],
                        inkwell: 5
                    },
                    player2: {
                        character: [{ card: 'pete_games referee', damage: 2 }]
                    }
                });
            });

            it('should remove damage from an opposing character', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.mirabelMadrigalResourcefulDaughter);
                context.player1.clickPrompt('Play Mirabel Madrigal');

                context.player1.setDistributeHealingPromptState(new Map([
                    [context.peteGamesReferee, 2]
                ]));

                expect(context.peteGamesReferee.damage).toBe(0);
            });
        });
    });
});
