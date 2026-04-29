describe('Mickey Mouse Experienced Traveler', function () {
    integration(function (contextRef) {
        describe('[Lighting the Way] - may draw a card on quest if another char was played', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['mickey mouse_experienced traveler'],
                        hand: ['mr. incredible_bob parr'],
                        deck: ['pete_games referee'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should trigger optional draw when another character was played this turn', function () {
                const { context } = contextRef;

                // Play another character first
                context.player1.clickCard(context.mrIncredibleBobParr);
                context.player1.clickPrompt('Play Mr. Incredible');

                const initialHandSize = context.player1.hand.length;

                // Quest with Mickey
                context.player1.clickCard(context.mickeyMouseExperiencedTraveler);
                context.player1.clickPrompt('Quest');

                // [Lighting the Way] optional trigger fires
                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Trigger');

                expect(context.player1.hand.length).toBe(initialHandSize + 1);
            });

            it('should not draw when passing the optional', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.mrIncredibleBobParr);
                context.player1.clickPrompt('Play Mr. Incredible');

                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.mickeyMouseExperiencedTraveler);
                context.player1.clickPrompt('Quest');

                context.player1.clickPrompt('Pass');

                expect(context.player1.hand.length).toBe(initialHandSize);
            });
        });

        describe('[Lighting the Way] - no trigger without another character played', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['mickey mouse_experienced traveler'],
                        deck: ['pete_games referee'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should not trigger when no other character was played this turn', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.mickeyMouseExperiencedTraveler);
                context.player1.clickPrompt('Quest');

                // No Trigger/Pass prompt — condition not met
                expect(context.player1.hand.length).toBe(initialHandSize);
            });
        });
    });
});
