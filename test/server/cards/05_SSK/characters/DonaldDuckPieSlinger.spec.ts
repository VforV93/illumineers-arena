describe('Donald Duck Pie Slinger', function () {
    integration(function (contextRef) {
        describe('[HUMBLE PIE] When you play this character using Shift, each opponent loses 2 lore.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['donald duck_pie slinger'],
                        character: ['donald duck_focused flatfoot'],
                        inkwell: 10
                    },
                    player2: {
                        lore: 5
                    }
                });
            });

            it('should make each opponent lose 2 lore when played using Shift', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.donaldDuckPieSlinger);
                context.player1.clickPrompt('Play Donald Duck with Shift');
                context.player1.clickCard(context.donaldDuckFocusedFlatfoot);

                expect(context.player2.lore).toBe(3);
            });
        });

        describe('[RAGING DUCK] While an opponent has 10 or more lore, this character gets +6 strength.', function () {
            describe('when opponent has fewer than 10 lore', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['donald duck_pie slinger']
                        },
                        player2: {
                            lore: 9
                        }
                    });
                });

                it('should have base strength when opponent has fewer than 10 lore', function () {
                    const { context } = contextRef;
                    expect(context.donaldDuckPieSlinger.getStrength()).toBe(3);
                });
            });

            describe('when opponent has 10 or more lore', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['donald duck_pie slinger']
                        },
                        player2: {
                            lore: 10
                        }
                    });
                });

                it('should get +6 strength when opponent has 10 or more lore', function () {
                    const { context } = contextRef;
                    expect(context.donaldDuckPieSlinger.getStrength()).toBe(9);
                });
            });
        });
    });
});
