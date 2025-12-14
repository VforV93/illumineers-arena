describe('Pluto Determined Defender', function() {
    integration(function(contextRef) {
        describe('Pluto Determined Defender\'s ability, [GUARD DOG] At the start of your turn, remove up to 3 damage from this character.', function() {
            describe('when the opponent has a character in play', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                        },
                        player2: {
                            character: [{
                                card: 'pluto_determined defender',
                                damage: 4
                            }]
                        }
                    });
                });

                it('heals 3 damage at the start of your turn', function () {
                    const { context } = contextRef;

                    expect(context.plutoDeterminedDefender.damage).toBe(4);

                    context.player1.passAction();

                    expect(context.plutoDeterminedDefender).toBeInZone('character');

                    expect(context.player2).toBeAbleToSelectExactly([context.plutoDeterminedDefender]);
                    context.player2.setDistributeHealingPromptState(new Map([
                        [context.plutoDeterminedDefender, 3],
                    ]));
                    expect(context.plutoDeterminedDefender.damage).toBe(1);
                });

                it('heals 2 damage at the start of your turn', function () {
                    const { context } = contextRef;

                    expect(context.plutoDeterminedDefender.damage).toBe(4);

                    context.player1.passAction();

                    expect(context.plutoDeterminedDefender).toBeInZone('character');

                    expect(context.player2).toBeAbleToSelectExactly([context.plutoDeterminedDefender]);
                    context.player2.setDistributeHealingPromptState(new Map([
                        [context.plutoDeterminedDefender, 2],
                    ]));
                    expect(context.plutoDeterminedDefender.damage).toBe(2);
                });

                it('heals 1 damage at the start of your turn', function () {
                    const { context } = contextRef;

                    expect(context.plutoDeterminedDefender.damage).toBe(4);

                    context.player1.passAction();

                    expect(context.plutoDeterminedDefender).toBeInZone('character');

                    expect(context.player2).toBeAbleToSelectExactly([context.plutoDeterminedDefender]);
                    context.player2.setDistributeHealingPromptState(new Map([
                        [context.plutoDeterminedDefender, 1],
                    ]));
                    expect(context.plutoDeterminedDefender.damage).toBe(3);
                });

                it('heals 0 damage at the start of your turn', function () {
                    const { context } = contextRef;

                    expect(context.plutoDeterminedDefender.damage).toBe(4);

                    context.player1.passAction();

                    expect(context.plutoDeterminedDefender).toBeInZone('character');

                    expect(context.player2).toBeAbleToSelectExactly([context.plutoDeterminedDefender]);
                    context.player2.setDistributeHealingPromptState(new Map([
                        [context.plutoDeterminedDefender, 0],
                    ]));
                    expect(context.plutoDeterminedDefender.damage).toBe(4);
                });
            });

            describe('when there is no damage on the character no ability', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                        },
                        player2: {
                            character: ['pluto_determined defender']
                        }
                    });
                });

                it('does not trigger at the start of your turn', function () {
                    const { context } = contextRef;

                    context.player1.passAction();

                    expect(context.player2.currentPrompt().menuTitle).toContain('Choose an action');
                    expect(context.plutoDeterminedDefender).toBeInZone('character');
                });
            });
        });
    });
});
