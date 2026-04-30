describe('The Nokk Mythical Spirit', function () {
    integration(function (contextRef) {
        describe('[TURNING TIDES] When you play this character, you may move up to 2 damage counters from chosen character to chosen opposing character.', function () {
            describe('when moving damage from a character to an opposing character', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['the nokk_mythical spirit'],
                            character: [{ card: 'elsa_snow queen', damage: 2 }],
                            inkwell: 6
                        },
                        player2: {
                            character: ['doc_bold knight']
                        }
                    });
                });

                it('should move up to 2 damage from chosen character to chosen opposing character', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.theNokkMythicalSpirit);
                    context.player1.clickPrompt('Play The Nokk');

                    // Select source character and amount to move
                    context.player1.setMoveDamagePromptState(new Map([
                        [context.elsaSnowQueen, 2]
                    ]));

                    // Select opposing character as destination
                    context.player1.clickCard(context.docBoldKnight);

                    expect(context.elsaSnowQueen.damage).toBe(0);
                    expect(context.docBoldKnight.damage).toBe(2);
                    expect(context.theNokkMythicalSpirit).toBeInZone('character');
                });
            });

            describe('when choosing not to move any damage', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['the nokk_mythical spirit'],
                            character: [{ card: 'elsa_snow queen', damage: 2 }],
                            inkwell: 6
                        },
                        player2: {
                            character: ['doc_bold knight']
                        }
                    });
                });

                it('should not move any damage when player chooses nothing', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.theNokkMythicalSpirit);
                    context.player1.clickPrompt('Play The Nokk');

                    // Submit empty distribution — no damage moved
                    context.player1.setMoveDamagePromptState(new Map());

                    expect(context.elsaSnowQueen.damage).toBe(2);
                    expect(context.docBoldKnight.damage).toBe(0);
                    expect(context.theNokkMythicalSpirit).toBeInZone('character');
                });
            });
        });
    });
});
