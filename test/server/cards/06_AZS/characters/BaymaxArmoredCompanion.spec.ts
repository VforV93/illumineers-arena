describe('Baymax Armored Companion', function() {
    integration(function(contextRef) {
        describe('Baymax Armored Companion\'s ability, when you play this character and whenever he quests, you may remove up to 2 damage from another chosen character of yours', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{
                            card: 'alice_savvy sailor',
                            damage: 2
                        },
                        {
                            card: 'john silver_ship\'s cook',
                            damage: 1
                        }],
                        hand: ['baymax_armored companion']
                    },
                    player2: {

                    }
                });
            });

            it('should be able to use the ability', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.baymaxArmoredCompanion);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Baymax',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Baymax');
                expect(context.baymaxArmoredCompanion).toBeInZone('character');
                expect(context.player1).toBeAbleToSelectExactly([context.aliceSavvySailor, context.johnSilverShipsCook]);
                context.player1.clickCard(context.aliceSavvySailor);
                context.player1.setDistributeHealingPromptState(new Map([
                    [context.aliceSavvySailor, 2],
                ]));
                expect(context.aliceSavvySailor.damage).toBe(0);
                expect(context.player1.lore).toBe(2);

                context.player1.passAction();
                context.player2.passAction();

                context.player1.clickCard(context.baymaxArmoredCompanion);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Quest',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Quest');
                expect(context.player1).toBeAbleToSelectExactly([context.aliceSavvySailor, context.johnSilverShipsCook]);
                context.player1.clickCard(context.johnSilverShipsCook);
                context.player1.setDistributeHealingPromptState(new Map([
                    [context.johnSilverShipsCook, 1],
                ]));

                expect(context.johnSilverShipsCook.damage).toBe(0);
                expect(context.player1.lore).toBe(5);
            });
        });
    });
});
