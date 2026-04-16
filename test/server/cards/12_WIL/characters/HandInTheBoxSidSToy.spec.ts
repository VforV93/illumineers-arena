describe('Hand-in-the-Box Sid\'s Toy', function () {
    integration(function (contextRef) {
        describe('[Spring-Loaded] - play for free by putting a Toy from discard on bottom of deck', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['hand-in-the-box_sid\'s toy'],
                        discard: ['woody_leader of the toys'],
                        inkwell: 0
                    },
                    player2: {}
                });
            });

            it('should play for free when a Toy character is moved from discard to bottom of deck', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.handintheboxSidsToy);

                // Two play options should appear
                expect(context.player1).toHaveEnabledPromptButton('[Spring-Loaded] Put a Toy character card from your discard on the bottom of your deck to play this character for free.');
                context.player1.clickPrompt('[Spring-Loaded] Put a Toy character card from your discard on the bottom of your deck to play this character for free.');

                // Choose Woody from discard
                expect(context.player1).toBeAbleToSelectAllOf([context.woodyLeaderOfTheToys]);
                context.player1.clickCard(context.woodyLeaderOfTheToys);

                // Hand-in-the-Box enters play, Woody goes to bottom of deck, 0 ink spent
                expect(context.handintheboxSidsToy).toBeInZone('character');
                expect(context.woodyLeaderOfTheToys).toBeInZone('deck');
                expect(context.player1.exertedInkCount).toBe(0);
            });
        });

        describe('[Spring-Loaded] - not available when no Toy character in discard', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['hand-in-the-box_sid\'s toy'],
                        discard: ['elsa_snow queen'],
                        inkwell: 0
                    },
                    player2: {}
                });
            });

            it('should not offer Spring-Loaded when no Toy character is in discard', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.handintheboxSidsToy);

                // Spring-Loaded requires a Toy from discard — Elsa is not a Toy
                // With 0 ink and no valid Toy, no play action is available
                expect(context.player1).not.toHaveEnabledPromptButton('[Spring-Loaded] Put a Toy character card from your discard on the bottom of your deck to play this character for free.');
            });
        });

        describe('normal play - pays the 2 ink cost', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['hand-in-the-box_sid\'s toy'],
                        inkwell: 2
                    },
                    player2: {}
                });
            });

            it('should play normally for 2 ink when no alternate option is chosen', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.handintheboxSidsToy);
                context.player1.clickPrompt('Play Hand-in-the-Box');

                expect(context.handintheboxSidsToy).toBeInZone('character');
                expect(context.player1.exertedInkCount).toBe(2);
            });
        });
    });
});
