describe('Mystical Rose', function () {
    integration(function (contextRef) {
        describe('[DISPEL THE ENTANGLEMENT] Banish this item — Beast gets +2 this turn', function () {
            describe('when a Beast character is in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            item: ['mystical rose'],
                            character: ['beast_hardheaded']
                        },
                        player2: {
                            character: ['pete_games referee']
                        }
                    });
                });

                it('should give Beast +2 strength this turn', function () {
                    const { context } = contextRef;

                    const strengthBefore = context.beastHardheaded.getStrength();

                    context.player1.clickCard(context.mysticalRose);
                    context.player1.clickPrompt('[DISPEL THE ENTANGLEMENT] Banish this item — Chosen character named Beast gets +2 this turn. If you have a character named Belle in play, move up to 3 damage counters from chosen character to chosen opposing character.');
                    context.player1.clickCard(context.beastHardheaded);

                    expect(context.beastHardheaded.getStrength()).toBe(strengthBefore + 2);
                    expect(context.mysticalRose).toBeInZone('discard');
                });

                it('should restore strength at end of turn', function () {
                    const { context } = contextRef;

                    const strengthBefore = context.beastHardheaded.getStrength();

                    context.player1.clickCard(context.mysticalRose);
                    context.player1.clickPrompt('[DISPEL THE ENTANGLEMENT] Banish this item — Chosen character named Beast gets +2 this turn. If you have a character named Belle in play, move up to 3 damage counters from chosen character to chosen opposing character.');
                    context.player1.clickCard(context.beastHardheaded);

                    context.player1.passAction();

                    expect(context.beastHardheaded.getStrength()).toBe(strengthBefore);
                });

                it('should only allow targeting Beast characters', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.mysticalRose);
                    context.player1.clickPrompt('[DISPEL THE ENTANGLEMENT] Banish this item — Chosen character named Beast gets +2 this turn. If you have a character named Belle in play, move up to 3 damage counters from chosen character to chosen opposing character.');

                    expect(context.player1).toBeAbleToSelectExactly([context.beastHardheaded]);
                });
            });
        });
    });
});
