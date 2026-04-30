describe('Pete Steamboat Rival', function () {
    integration(function (contextRef) {
        describe('[SCRAM!] When you play this character, if you have another character named Pete in play, you may banish chosen opposing character.', function () {
            describe('when another Pete is in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['pete_steamboat rival'],
                            character: ['pete_born to cheat'],
                            inkwell: 10
                        },
                        player2: {
                            character: ['elsa_snow queen']
                        }
                    });
                });

                it('should allow banishing an opposing character', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.peteSteamboatRival);
                    context.player1.clickPrompt('Play Pete');

                    // Choose to banish
                    expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen]);
                    context.player1.clickCard(context.elsaSnowQueen);

                    expect(context.elsaSnowQueen).toBeInZone('discard');
                    expect(context.peteSteamboatRival).toBeInZone('character');
                });

                it('should allow choosing nothing', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.peteSteamboatRival);
                    context.player1.clickPrompt('Play Pete');

                    context.player1.clickPrompt('Choose nothing');

                    expect(context.elsaSnowQueen).toBeInZone('character');
                });
            });

            describe('when no other Pete is in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['pete_steamboat rival'],
                            inkwell: 10
                        },
                        player2: {
                            character: ['elsa_snow queen']
                        }
                    });
                });

                it('should not fire the ability when no other Pete is in play', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.peteSteamboatRival);
                    context.player1.clickPrompt('Play Pete');

                    // Ability condition fails — Elsa is not affected
                    expect(context.elsaSnowQueen).toBeInZone('character');
                });
            });
        });
    });
});
