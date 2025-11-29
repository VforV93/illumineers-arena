
describe('Anna Braving the Storm', function() {
    integration(function(contextRef) {
        describe('Alice Savvy Sailor\'s ability, whenever this character quests, another chosen character of yours gets +1<LORE> and gains Ward until the start of your next turn', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            { card: 'elsa_snow queen', exerted: true }, 'alice_savvy sailor', 'anna_braving the storm']
                    },
                    player2: {
                        character: ['basil_practiced detective', 'elsa_the fifth spirit']
                    }
                });
            });

            it('should be able to use the ability', function () {
                const { context } = contextRef;

                expect(context.player1.lore).toBe(0);
                expect(context.elsaSnowQueen.getQuestValue()).toBe(1);
                expect(context.elsaSnowQueen.hasSomeKeyword('ward')).toBeFalse();

                context.player1.clickCard(context.aliceSavvySailor);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Quest',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Quest');

                expect(context.player1).toBeAbleToSelectAllOf([context.elsaSnowQueen]);
                expect(context.player1).toBeAbleToSelectNoneOf([context.basilPracticedDetective, context.elsaTheFifthSpirit]);

                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen.getQuestValue()).toBe(2);
                expect(context.elsaSnowQueen.hasSomeKeyword('ward')).toBeTrue();
                expect(context.player1.lore).toBe(2);
            });
        });
    });
});