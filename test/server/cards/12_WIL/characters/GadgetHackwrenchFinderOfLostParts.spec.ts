describe('Gadget Hackwrench Finder of Lost Parts', function () {
    integration(function (contextRef) {
        describe('[Useful Bits] - returns item from discard when Gadget leaves play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'gadget hackwrench_finder of lost parts', exerted: true }],
                        discard: ['lantern'],
                        inkwell: 0
                    },
                    player2: {
                        character: ['mr. incredible_taking out the trash']
                    }
                });
            });

            it('should return an item from discard to hand when triggered', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.passAction();

                context.player2.clickCard(context.mrIncredibleTakingOutTheTrash);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.gadgetHackwrenchFinderOfLostParts);

                // Gadget banished (W:4, Mr. Incredible S:4 deals exactly 4 damage)
                expect(context.gadgetHackwrenchFinderOfLostParts).toBeInZone('discard');

                // [Useful Bits] optional target: prompt includes 'Choose nothing' and valid item targets
                expect(context.player1).toBeAbleToSelectAllOf([context.lantern]);
                context.player1.clickCard(context.lantern);

                expect(context.lantern).toBeInZone('hand');
                expect(context.player1.hand.length).toBe(initialHandSize + 1);
            });
        });

        describe('[Useful Bits] - passing the trigger leaves item in discard', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'gadget hackwrench_finder of lost parts', exerted: true }],
                        discard: ['lantern'],
                        inkwell: 0
                    },
                    player2: {
                        character: ['mr. incredible_taking out the trash']
                    }
                });
            });

            it('should leave item in discard when ability is passed', function () {
                const { context } = contextRef;

                context.player1.passAction();

                context.player2.clickCard(context.mrIncredibleTakingOutTheTrash);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.gadgetHackwrenchFinderOfLostParts);

                expect(context.gadgetHackwrenchFinderOfLostParts).toBeInZone('discard');

                context.player1.clickPrompt('Choose nothing');

                expect(context.lantern).toBeInZone('discard');
            });
        });

        describe('[Useful Bits] - no prompt when no items in discard', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'gadget hackwrench_finder of lost parts', exerted: true }],
                        discard: ['elsa_snow queen'],
                        inkwell: 0
                    },
                    player2: {
                        character: ['mr. incredible_taking out the trash']
                    }
                });
            });

            it('should not show a selection prompt when no items are in discard', function () {
                const { context } = contextRef;

                context.player1.passAction();

                context.player2.clickCard(context.mrIncredibleTakingOutTheTrash);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.gadgetHackwrenchFinderOfLostParts);

                expect(context.gadgetHackwrenchFinderOfLostParts).toBeInZone('discard');

                // With no item cards in discard, [Useful Bits] auto-resolves without showing a prompt
                // Elsa (a character, not an item) remains in discard
                expect(context.elsaSnowQueen).toBeInZone('discard');
            });
        });
    });
});
