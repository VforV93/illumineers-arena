describe('Alma Madrigal Leading The Way', function () {
    integration(function (contextRef) {
        describe('[Protecting the Family] - exerts opposing character when another Madrigal is in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['agustin madrigal_exceptionally kind'],
                        hand: ['alma madrigal_leading the way'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should offer to exert an opposing character when another Madrigal is in play', function () {
                const { context } = contextRef;

                expect(context.elsaSnowQueen.exerted).toBeFalse();

                context.player1.clickCard(context.almaMadrigalLeadingTheWay);
                context.player1.clickPrompt('Play Alma Madrigal');

                expect(context.almaMadrigalLeadingTheWay).toBeInZone('character');

                // [Protecting the Family] optional prompt fires because another Madrigal is in play
                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Trigger');

                // Select Elsa to exert
                expect(context.player1).toBeAbleToSelect(context.elsaSnowQueen);
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen.exerted).toBeTrue();
            });
        });

        describe('[Protecting the Family] - no prompt when no other Madrigal is in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['elsa_snow queen'],
                        hand: ['alma madrigal_leading the way'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should not prompt when no other Madrigal character is in play', function () {
                const { context } = contextRef;

                expect(context.peteGamesReferee.exerted).toBeFalse();

                context.player1.clickCard(context.almaMadrigalLeadingTheWay);
                context.player1.clickPrompt('Play Alma Madrigal');

                expect(context.almaMadrigalLeadingTheWay).toBeInZone('character');

                // No Madrigal in play — no optional prompt shown, Pete stays ready
                expect(context.peteGamesReferee.exerted).toBeFalse();
            });
        });

        describe('[Protecting the Family] - can pass the optional exert', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['agustin madrigal_exceptionally kind'],
                        hand: ['alma madrigal_leading the way'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should not exert when the optional is passed', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.almaMadrigalLeadingTheWay);
                context.player1.clickPrompt('Play Alma Madrigal');

                context.player1.clickPrompt('Pass');

                expect(context.elsaSnowQueen.exerted).toBeFalse();
            });
        });
    });
});
