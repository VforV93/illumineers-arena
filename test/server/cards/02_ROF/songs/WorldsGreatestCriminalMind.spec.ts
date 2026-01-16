describe('World\'s Greatest Criminal Mind', function() {
    integration(function(contextRef) {
        describe('World\'s Greatest Criminal Mind\'s ability, Banish chosen character with 5 <STRENGTH> or more.', function() {
            describe('when opponent has one character with strength >= 5', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['world\'s greatest criminal mind']
                        },
                        player2: {
                            character: ['aladdin_heroic outlaw']
                        }
                    });
                });

                it('should banish the chosen opposing character', function () {
                    const { context } = contextRef;

                    // Play World's Greatest Criminal Mind
                    context.player1.clickCard(context.worldsGreatestCriminalMind);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Play World\'s Greatest Criminal Mind',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Play World\'s Greatest Criminal Mind');

                    // Should be prompted to choose a target
                    expect(context.player1).toBeAbleToSelect(context.aladdinHeroicOutlaw);
                    context.player1.clickCard(context.aladdinHeroicOutlaw);

                    // Character should be banished
                    expect(context.aladdinHeroicOutlaw).toBeInZone('discard');
                });
            });

            describe('when opponent has multiple characters with strength >= 5', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['world\'s greatest criminal mind']
                        },
                        player2: {
                            character: ['aladdin_heroic outlaw', 'baloo_ol\' iron paws']
                        }
                    });
                });

                it('should allow choosing one character to banish', function () {
                    const { context } = contextRef;

                    // Play World's Greatest Criminal Mind
                    context.player1.clickCard(context.worldsGreatestCriminalMind);
                    context.player1.clickPrompt('Play World\'s Greatest Criminal Mind');

                    // Should be able to select any character with strength >= 5
                    expect(context.player1).toBeAbleToSelect(context.aladdinHeroicOutlaw);
                    expect(context.player1).toBeAbleToSelect(context.balooOlIronPaws);

                    context.player1.clickCard(context.aladdinHeroicOutlaw);

                    // Only the selected character should be banished
                    expect(context.aladdinHeroicOutlaw).toBeInZone('discard');
                    expect(context.balooOlIronPaws).toBeInZone('character');
                });
            });

            describe('when opponent has characters with strength < 5', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['world\'s greatest criminal mind']
                        },
                        player2: {
                            character: ['elsa_snow queen', 'basil_practiced detective']
                        }
                    });
                });

                it('should complete without targeting when no valid targets exist', function () {
                    const { context } = contextRef;

                    // Play World's Greatest Criminal Mind
                    context.player1.clickCard(context.worldsGreatestCriminalMind);
                    context.player1.clickPrompt('Play World\'s Greatest Criminal Mind');

                    // Song should complete without targeting since no valid targets
                    // Characters should remain in play
                    expect(context.elsaSnowQueen).toBeInZone('character');
                    expect(context.basilPracticedDetective).toBeInZone('character');

                    // Player should be back to action phase
                    expect(context.player1).toHaveEnabledPromptButton('Pass');
                });
            });

            describe('when opponent has mix of characters with strength >= 5 and < 5', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['world\'s greatest criminal mind']
                        },
                        player2: {
                            character: ['aladdin_heroic outlaw', 'elsa_snow queen', 'basil_practiced detective']
                        }
                    });
                });

                it('should only allow targeting characters with strength >= 5', function () {
                    const { context } = contextRef;

                    // Play World's Greatest Criminal Mind
                    context.player1.clickCard(context.worldsGreatestCriminalMind);
                    context.player1.clickPrompt('Play World\'s Greatest Criminal Mind');

                    // Should only be able to select character with strength >= 5
                    expect(context.player1).toBeAbleToSelect(context.aladdinHeroicOutlaw);
                    expect(context.player1).not.toBeAbleToSelect(context.elsaSnowQueen);
                    expect(context.player1).not.toBeAbleToSelect(context.basilPracticedDetective);

                    context.player1.clickCard(context.aladdinHeroicOutlaw);

                    // Only the selected character should be banished
                    expect(context.aladdinHeroicOutlaw).toBeInZone('discard');
                    expect(context.elsaSnowQueen).toBeInZone('character');
                    expect(context.basilPracticedDetective).toBeInZone('character');
                });
            });

            describe('when opponent has no characters', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['world\'s greatest criminal mind']
                        },
                        player2: {
                            character: []
                        }
                    });
                });

                it('should still allow playing the song and complete without effect', function () {
                    const { context } = contextRef;

                    // Play World's Greatest Criminal Mind
                    context.player1.clickCard(context.worldsGreatestCriminalMind);
                    context.player1.clickPrompt('Play World\'s Greatest Criminal Mind');

                    // Song should complete without targeting
                    // Player should be back to action phase
                    expect(context.player1).toHaveEnabledPromptButton('Pass');
                });
            });
        });
    });
});
