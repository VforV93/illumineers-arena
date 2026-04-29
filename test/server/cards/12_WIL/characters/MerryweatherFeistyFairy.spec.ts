describe('Merryweather Feisty Fairy', function () {
    integration(function (contextRef) {
        describe('[Ward] - opponents cannot choose Merryweather with effects', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['merryweather_feisty fairy']
                    },
                    player2: {
                        hand: ['inner strength'],
                        inkwell: 3
                    }
                });
            });

            it('should have the Ward keyword', function () {
                const { context } = contextRef;

                expect(context.merryweatherFeistyFairy.hasSomeKeyword('ward')).toBeTrue();
            });

            it('should not be selectable by opponent effects', function () {
                const { context } = contextRef;

                context.player1.passAction();

                context.player2.clickCard(context.innerStrength);
                context.player2.clickPrompt('Play Inner Strength');

                expect(context.player2).not.toBeAbleToSelect(context.merryweatherFeistyFairy);
            });
        });

        describe('[Ward] - opponents CAN challenge Merryweather', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'merryweather_feisty fairy', exerted: true }]
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should be challengeable despite Ward', function () {
                const { context } = contextRef;

                context.player1.passAction();

                context.player2.clickCard(context.peteGamesReferee);
                context.player2.clickPrompt('Challenge');

                expect(context.player2).toBeAbleToSelect(context.merryweatherFeistyFairy);
            });
        });
    });
});
