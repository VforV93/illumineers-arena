describe('Gazelle Ballad Singer', function() {
    integration(function(contextRef) {
        describe('Gazelle Ballad Singer\'s ability [CROWD FAVORITE] When you play this character, you may put a song card from your discard on the top of your deck.', function() {
            describe('when there is a song in discard', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['gazelle_ballad singer'],
                            discard: ['dig a little deeper', 'basil_practiced detective', 'one jump ahead'],
                            deck: ['doc_bold knight', 'pete_games referee'],
                            inkwell: 5
                        }
                    });
                });

                it('should allow player to put a song from discard on top of deck', function () {
                    const { context } = contextRef;

                    const initialDiscardCount = context.player1.discard.length;
                    const initialDeckCount = context.player1.deck.length;

                    // Play Gazelle
                    context.player1.clickCard(context.gazelleBalladSinger);
                    expect(context.player1).toHaveEnabledPromptButtons([
                        'Play Gazelle',
                        'Cancel'
                    ]);
                    context.player1.clickPrompt('Play Gazelle');

                    // Should be prompted to select a song from discard
                    expect(context.player1).toBeAbleToSelectExactly([
                        context.digALittleDeeper,
                        context.oneJumpAhead
                    ]);
                    expect(context.player1).toBeAbleToSelectNoneOf([context.basilPracticedDetective]);

                    // Select a song to put on top of deck
                    context.player1.clickCard(context.digALittleDeeper);
                    context.player1.clickPrompt('Done');

                    // Verify the song was moved to deck
                    expect(context.digALittleDeeper).toBeInZone('deck');
                    expect(context.player1.deck.length).toBe(initialDeckCount + 1);
                    expect(context.player1.discard.length).toBe(initialDiscardCount - 1);

                    // Verify the card is on top of deck by checking first card
                    expect(context.player1.deck[0]).toBe(context.digALittleDeeper);

                    // Verify Gazelle is in play
                    expect(context.gazelleBalladSinger).toBeInZone('character');
                });

                it('should allow player to choose which song to put on top of deck', function () {
                    const { context } = contextRef;

                    // Play Gazelle
                    context.player1.clickCard(context.gazelleBalladSinger);
                    context.player1.clickPrompt('Play Gazelle');

                    // Select the other song
                    context.player1.clickCard(context.oneJumpAhead);
                    context.player1.clickPrompt('Done');

                    // Verify the selected song is on top of deck
                    expect(context.oneJumpAhead).toBeInZone('deck');
                    expect(context.player1.deck[0]).toBe(context.oneJumpAhead);
                    expect(context.digALittleDeeper).toBeInZone('discard');
                });
            });

            describe('when the ability is optional', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['gazelle_ballad singer'],
                            discard: ['dig a little deeper', 'one jump ahead'],
                            deck: ['doc_bold knight'],
                            inkwell: 5
                        }
                    });
                });

                it('should allow player to decline using the ability', function () {
                    const { context } = contextRef;

                    const initialDiscardCount = context.player1.discard.length;
                    const initialDeckCount = context.player1.deck.length;

                    // Play Gazelle
                    context.player1.clickCard(context.gazelleBalladSinger);
                    context.player1.clickPrompt('Play Gazelle');

                    // Should be prompted to select a song, but can choose nothing
                    expect(context.player1).toBeAbleToSelectExactly([
                        context.digALittleDeeper,
                        context.oneJumpAhead
                    ]);
                    expect(context.player1).toHaveEnabledPromptButton('Choose nothing');

                    // Choose not to select any song
                    context.player1.clickPrompt('Choose nothing');

                    // Verify no cards were moved
                    expect(context.player1.deck.length).toBe(initialDeckCount);
                    expect(context.player1.discard.length).toBe(initialDiscardCount);
                    expect(context.digALittleDeeper).toBeInZone('discard');
                    expect(context.oneJumpAhead).toBeInZone('discard');
                    expect(context.gazelleBalladSinger).toBeInZone('character');
                });
            });

            describe('when there are no songs in discard', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['gazelle_ballad singer'],
                            discard: ['basil_practiced detective', 'pete_games referee'],
                            deck: ['doc_bold knight'],
                            inkwell: 5
                        }
                    });
                });

                it('should play normally without prompting for target selection', function () {
                    const { context } = contextRef;

                    const initialDiscardCount = context.player1.discard.length;
                    const initialDeckCount = context.player1.deck.length;

                    // Play Gazelle
                    context.player1.clickCard(context.gazelleBalladSinger);
                    context.player1.clickPrompt('Play Gazelle');

                    expect(context.player1).not.toHaveEnabledPromptButton('Choose nothing');

                    // Should not prompt for song selection since there are no songs
                    expect(context.gazelleBalladSinger).toBeInZone('character');
                    expect(context.player1.deck.length).toBe(initialDeckCount);
                    expect(context.player1.discard.length).toBe(initialDiscardCount);
                });
            });
        });
    });
});

