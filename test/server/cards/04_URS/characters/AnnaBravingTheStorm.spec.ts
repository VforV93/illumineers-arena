describe('Anna Braving the Storm', function() {
    integration(function(contextRef) {
        describe('Anna Braving the Storm\'s ability, if you have another Hero character in play, this character gets +1<LORE>', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            { card: 'elsa_snow queen' }],
                        hand: ['anna_braving the storm'],
                        inkwell: 10,
                    },
                    player2: {
                        character: ['basil_practiced detective', 'basil_practiced detective', 'basil_practiced detective', 'basil_practiced detective'],
                        hand: ['strength of a raging fire'],
                        inkwell: 10,
                    }
                });
            });

            it('should be able to use the ability', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.annaBravingTheStorm);

                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Anna',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Anna');
                expect(context.annaBravingTheStorm).toBeInZone('character');


                expect(context.annaBravingTheStorm.getQuestValue()).toBe(2);
                context.player1.passAction();

                context.player2.clickCard(context.strengthOfARagingFire);
                context.player2.clickPrompt('Play Strength of a Raging Fire');
                context.player2.clickCard(context.elsaSnowQueen);
                expect(context.annaBravingTheStorm.getQuestValue()).toBe(1);
            });
        });
    });
});