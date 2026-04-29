describe('Julieta Madrigal Caring Baker', function () {
    integration(function (contextRef) {
        describe('[Restoring Recipe] - removes up to 1 damage when played', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['julieta madrigal_caring baker'],
                        character: [{ card: 'elsa_snow queen', damage: 2 }],
                        inkwell: 3
                    },
                    player2: {}
                });
            });

            it('should remove 1 damage from chosen character when played', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.julietaMadrigalCaringBaker);
                context.player1.clickPrompt('Play Julieta Madrigal');

                context.player1.setDistributeHealingPromptState(new Map([
                    [context.elsaSnowQueen, 1]
                ]));

                expect(context.elsaSnowQueen.damage).toBe(1);
            });

            it('should not heal when the ability is skipped', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.julietaMadrigalCaringBaker);
                context.player1.clickPrompt('Play Julieta Madrigal');

                context.player1.setDistributeHealingPromptState(new Map([]));

                expect(context.elsaSnowQueen.damage).toBe(2);
            });
        });

        describe('[Restoring Recipe] - removes up to 1 damage when questing', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['julieta madrigal_caring baker', { card: 'elsa_snow queen', damage: 2 }],
                        inkwell: 3
                    },
                    player2: {}
                });
            });

            it('should trigger healing when Julieta quests', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.julietaMadrigalCaringBaker);
                context.player1.clickPrompt('Quest');

                context.player1.setDistributeHealingPromptState(new Map([
                    [context.elsaSnowQueen, 1]
                ]));

                expect(context.elsaSnowQueen.damage).toBe(1);
            });

            it('should not heal when quest trigger is skipped', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.julietaMadrigalCaringBaker);
                context.player1.clickPrompt('Quest');

                context.player1.setDistributeHealingPromptState(new Map([]));

                expect(context.elsaSnowQueen.damage).toBe(2);
            });
        });
    });
});
