describe('Club Door', function () {
    integration(function (contextRef) {
        describe('[Cool Cats Only] - your locations can\'t be challenged by cost 2 or less characters', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['club door'],
                        location: ['pizza planet_spaceport'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['doc_bold knight']  // cost 2 — should be blocked
                    }
                });
            });

            it('should prevent cost 2 characters from challenging your locations', function () {
                const { context } = contextRef;

                context.player1.passAction();

                // Doc (cost 2) tries to challenge Pizza Planet
                context.player2.clickCard(context.docBoldKnight);
                // Challenge should not be available against the location
                expect(context.player2).not.toHaveEnabledPromptButton('Challenge');
            });
        });

        describe('[Cool Cats Only] - cost 3+ characters can still challenge locations', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['club door'],
                        location: ['pizza planet_spaceport'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['pete_games referee']  // cost 4 — can still challenge
                    }
                });
            });

            it('should allow cost 3+ characters to challenge locations', function () {
                const { context } = contextRef;

                context.player1.passAction();

                context.player2.clickCard(context.peteGamesReferee);
                expect(context.player2).toHaveEnabledPromptButton('Challenge');
            });
        });

        describe('normal play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['club door'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should play for 3 ink normally', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.clubDoor);
                context.player1.clickPrompt('Play Club Door');

                expect(context.clubDoor).toBeInZone('item');
                expect(context.player1.exertedInkCount).toBe(3);
            });
        });
    });
});
