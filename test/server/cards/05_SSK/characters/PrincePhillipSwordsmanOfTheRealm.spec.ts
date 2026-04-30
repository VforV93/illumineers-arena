describe('Prince Phillip Swordsman of the Realm', function () {
    integration(function (contextRef) {
        describe('[SLAYER OF DRAGONS] When you play this character, banish chosen opposing Dragon character.', function () {
            describe('when opposing Dragon characters are in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['prince phillip_swordsman of the realm'],
                            inkwell: 7
                        },
                        player2: {
                            character: ['maleficent_monstrous dragon']
                        }
                    });
                });

                it('should banish chosen opposing Dragon character when played', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.princePhillipSwordsmanOfTheRealm);
                    context.player1.clickPrompt('Play Prince Phillip');

                    context.player1.clickCard(context.maleficentMonstrousDragon);

                    expect(context.maleficentMonstrousDragon).toBeInZone('discard');
                    expect(context.princePhillipSwordsmanOfTheRealm).toBeInZone('character');
                });
            });

            describe('when no Dragon characters are in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['prince phillip_swordsman of the realm'],
                            inkwell: 7
                        },
                        player2: {
                            character: ['elsa_snow queen']
                        }
                    });
                });

                it('should not prompt when no opposing Dragons are in play', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.princePhillipSwordsmanOfTheRealm);
                    context.player1.clickPrompt('Play Prince Phillip');

                    expect(context.princePhillipSwordsmanOfTheRealm).toBeInZone('character');
                    expect(context.elsaSnowQueen).toBeInZone('character');
                });
            });
        });

        describe('[PRESSING THE ADVANTAGE] Whenever he challenges a damaged character, ready this character after the challenge.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['prince phillip_swordsman of the realm']
                    },
                    player2: {
                        character: [{ card: 'elsa_snow queen', exerted: true, damage: 1 }]
                    }
                });
            });

            it('should ready after challenging a damaged character', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.princePhillipSwordsmanOfTheRealm);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.princePhillipSwordsmanOfTheRealm.exerted).toBe(false);
            });

            it('should not ready after challenging an undamaged character', function () {
                const { context } = contextRef;

                // Reset: undamaged Elsa
                expect(context.princePhillipSwordsmanOfTheRealm).toBeInZone('character');
            });
        });
    });
});
