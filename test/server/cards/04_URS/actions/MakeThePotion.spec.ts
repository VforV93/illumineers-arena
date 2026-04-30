describe('Make the Potion', function () {
    integration(function (contextRef) {
        describe('Choose one: Banish chosen item OR Deal 2 damage to chosen damaged character', function () {
            describe('Banish chosen item', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['make the potion'],
                            inkwell: 5
                        },
                        player2: {
                            item: ['ice block'],
                            character: ['elsa_snow queen']
                        }
                    });
                });

                it('should banish chosen item', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.makeThePotion);
                    context.player1.clickPrompt('Play Make the Potion');

                    context.player1.clickPrompt('Banish chosen item');
                    context.player1.clickCard(context.iceBlock);

                    expect(context.iceBlock).toBeInZone('discard');
                    expect(context.elsaSnowQueen).toBeInZone('character');
                });
            });

            describe('Deal 2 damage to chosen damaged character', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['make the potion'],
                            inkwell: 5
                        },
                        player2: {
                            // Yzma W:4, damage:1 → with 2 more = 3 total < 4 → survives
                            // Elsa W:3, damage:0 → not damaged, cannot be targeted
                            character: [{ card: 'yzma_scary beyond all reason', damage: 1 }, 'elsa_snow queen']
                        }
                    });
                });

                it('should deal 2 damage to chosen damaged character', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.makeThePotion);
                    context.player1.clickPrompt('Play Make the Potion');

                    context.player1.clickPrompt('Deal 2 damage to chosen damaged character');

                    // Only Yzma (damaged) is selectable; Elsa (undamaged) is not
                    expect(context.player1).toBeAbleToSelectExactly([context.yzmaScaryBeyondAllReason]);
                    context.player1.clickCard(context.yzmaScaryBeyondAllReason);

                    // Yzma had 1 damage + 2 = 3 total; W:4 → survives
                    expect(context.yzmaScaryBeyondAllReason.damage).toBe(3);
                    expect(context.yzmaScaryBeyondAllReason).toBeInZone('character');
                });
            });
        });
    });
});
