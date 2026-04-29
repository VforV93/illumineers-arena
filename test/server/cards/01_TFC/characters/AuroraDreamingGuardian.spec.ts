describe('Aurora - Dreaming Guardian', function () {
    integration(function (contextRef) {
        describe('[PROTECTIVE EMBRACE] Your other characters gain Ward', function () {
            describe('when Aurora is in play with another friendly character', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['aurora_dreaming guardian', 'mickey mouse_artful rogue']
                        },
                        player2: {
                            hand: ['fire the cannons!'],
                            inkwell: 2
                        }
                    });
                });

                it('should grant Ward to other friendly characters', function () {
                    const { context } = contextRef;

                    expect(context.mickeyMouseArtfulRogue.hasSomeKeyword('ward')).toBeTrue();
                });

                it('should not grant Ward to Aurora herself', function () {
                    const { context } = contextRef;

                    expect(context.auroraDreamingGuardian.hasSomeKeyword('ward')).toBeFalse();
                });

                it('should prevent opponents from targeting friendly characters with effects', function () {
                    const { context } = contextRef;

                    context.player1.passAction();

                    context.player2.clickCard(context.fireTheCannons);
                    context.player2.clickPrompt('Play Fire the Cannons!');

                    // Mickey Mouse has Ward so cannot be targeted; Aurora has no Ward from her own ability
                    expect(context.player2).toBeAbleToSelectNoneOf([context.mickeyMouseArtfulRogue]);
                    expect(context.player2).toBeAbleToSelectAllOf([context.auroraDreamingGuardian]);
                });
            });

            describe('when Aurora leaves play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: [
                                { card: 'aurora_dreaming guardian', exerted: true },
                                'mickey mouse_artful rogue'
                            ]
                        },
                        player2: {
                            hand: ['fire the cannons!'],
                            // scar_fiery usurper has S:5, enough to banish Aurora (W:5)
                            character: ['scar_fiery usurper'],
                            inkwell: 2
                        }
                    });
                });

                it('should remove Ward from other characters when Aurora is banished', function () {
                    const { context } = contextRef;

                    // Verify Ward is active
                    expect(context.mickeyMouseArtfulRogue.hasSomeKeyword('ward')).toBeTrue();

                    // Player2 banishes Aurora via challenge
                    context.player1.passAction();
                    context.player2.clickCard(context.scarFieryUsurper);
                    context.player2.clickPrompt('Challenge');
                    context.player2.clickCard(context.auroraDreamingGuardian);

                    // Aurora is banished, Ward effect ends
                    expect(context.auroraDreamingGuardian).toBeInZone('discard');
                    expect(context.mickeyMouseArtfulRogue.hasSomeKeyword('ward')).toBeFalse();
                });
            });
        });
    });
});
