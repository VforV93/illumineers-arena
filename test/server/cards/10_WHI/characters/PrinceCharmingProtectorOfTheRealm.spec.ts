describe('Prince Charming Protector Of The Realm', function() {
    integration(function(contextRef) {
        describe('Prince Charming Protector Of The Realm\'s ability [PROTECTIVE PRESENCE] Each turn, only one character can challenge.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'prince charming_protector of the realm',
                            'stitch_carefree surfer',
                            'captain hook_forceful duelist'
                        ],
                        inkwell: 7
                    },
                    player2: {
                        character: [{ card: 'elsa_snow queen', exerted: true }, { card: 'basil_practiced detective', exerted: true }]
                    }
                });
            });

            it('should prevent additional challenges after the first one this turn', function () {
                const { context } = contextRef;

                // First challenge - should be allowed
                context.player1.clickCard(context.stitchCarefreeSurfer);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.elsaSnowQueen);

                // After the first challenge, no other character should be able to challenge
                // Prince Charming's ability applies the restriction to all players for this phase
                context.player1.clickCard(context.captainHookForcefulDuelist);
                // Captain Hook should not have a Challenge option available
                expect(context.player1).not.toHaveEnabledPromptButton('Challenge');
            });
        });

        describe('when Prince Charming is played after a character already challenged this turn', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['prince charming_protector of the realm'],
                        character: [
                            'stitch_carefree surfer',
                            'captain hook_forceful duelist'
                        ],
                        inkwell: 7
                    },
                    player2: {
                        character: [{ card: 'elsa_snow queen', exerted: true }, { card: 'basil_practiced detective', exerted: true }]
                    }
                });
            });

            it('should still prevent additional challenges for the rest of the turn', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.stitchCarefreeSurfer);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.elsaSnowQueen);

                context.player1.clickCard(context.princeCharmingProtectorOfTheRealm);
                context.player1.clickPrompt('Play Prince Charming');
                context.player1.clickPrompt('Play Ready');

                expect(context.princeCharmingProtectorOfTheRealm).toBeInZone('character');
                context.player1.clickCard(context.captainHookForcefulDuelist);
                expect(context.player1).not.toHaveEnabledPromptButton('Challenge');
            });
        });
    });
});
