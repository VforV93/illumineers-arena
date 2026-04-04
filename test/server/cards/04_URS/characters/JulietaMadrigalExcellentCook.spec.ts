describe('Julieta Madrigal Excellent Cook', function() {
    integration(function(contextRef) {
        describe('Julieta Madrigal\'s ability [SIGNATURE RECIPE] When you play this character, you may remove up to 2 damage from chosen character. If you removed damage this way, you may draw a card.', function() {
            it('should not allow targeting an opponent\'s Ward character', function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['julieta madrigal_excellent cook'],
                        character: [
                            { card: 'elsa_snow queen', damage: 1 }
                        ],
                        inkwell: 10
                    },
                    player2: {
                        character: [
                            { card: 'kuzco_temperamental emperor', damage: 2 }
                        ]
                    }
                }).then(function() {
                    const { context } = contextRef;

                    context.player1.clickCard(context.julietaMadrigalExcellentCook);
                    context.player1.clickPrompt('Play Julieta Madrigal');

                    // Own non-Ward character IS selectable (proves the prompt is active and functional)
                    expect(context.player1).toBeAbleToSelectAllOf([context.elsaSnowQueen]);
                    // Kuzco has Ward - the choosing player (player1) cannot select an opponent's Ward character
                    expect(context.player1).toBeAbleToSelectNoneOf([context.kuzcoTemperamentalEmperor]);

                    context.player1.setDistributeHealingPromptState(new Map([]));
                });
            });

            it('should allow targeting own Ward character', function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['julieta madrigal_excellent cook'],
                        character: [
                            { card: 'kuzco_temperamental emperor', damage: 2 }
                        ],
                        inkwell: 10
                    },
                    player2: {}
                }).then(function() {
                    const { context } = contextRef;

                    context.player1.clickCard(context.julietaMadrigalExcellentCook);
                    context.player1.clickPrompt('Play Julieta Madrigal');

                    // Ward only blocks opponents - a player can select their own Ward character
                    expect(context.player1).toBeAbleToSelectAllOf([context.kuzcoTemperamentalEmperor]);

                    context.player1.setDistributeHealingPromptState(new Map([]));
                });
            });

            it('should remove damage from chosen character', function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['julieta madrigal_excellent cook'],
                        character: [
                            { card: 'elsa_snow queen', damage: 2 }
                        ],
                        inkwell: 10
                    },
                    player2: {}
                }).then(function() {
                    const { context } = contextRef;

                    context.player1.clickCard(context.julietaMadrigalExcellentCook);
                    context.player1.clickPrompt('Play Julieta Madrigal');

                    // Julieta goes directly to a distribute prompt — no card-click step needed
                    context.player1.setDistributeHealingPromptState(new Map([
                        [context.elsaSnowQueen, 2]
                    ]));

                    expect(context.elsaSnowQueen.damage).toBe(0);
                });
            });
        });
    });
});
