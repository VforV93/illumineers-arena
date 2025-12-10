describe('Lady Miss Park Avenue', function() {
    integration(function(contextRef) {
        describe('Lady Miss Park Avenue\'s ability [SOMETHING WONDERFUL] When you play this character, you may return up to 2 character cards with cost 2 or less each from your discard to your hand.', function() {
            describe('when shifting onto another Lady with two valid choices in discard', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['lady_elegant spaniel'],
                            hand: ['lady_miss park avenue'],
                            discard: ['webby vanderquack_mystery enthusiast', 'basil_practiced detective', 'pete_games referee'],
                            inkwell: ['elsa_snow queen', 'doc_bold knight', 'captain hook_forceful duelist']
                        },
                        player2: {
                        }
                    });
                });

                it('returns up to two cost 2 or less characters from discard to hand', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.ladyMissParkAvenue);
                    context.player1.clickPrompt('Play Lady with Shift');

                    expect(context.player1).toBeAbleToSelectExactly([context.ladyElegantSpaniel]);
                    context.player1.clickCard(context.ladyElegantSpaniel);

                    expect(context.player1).toBeAbleToSelectExactly([
                        context.webbyVanderquackMysteryEnthusiast,
                        context.basilPracticedDetective
                    ]);
                    expect(context.player1).toBeAbleToSelectNoneOf([context.peteGamesReferee]);

                    context.player1.clickCard(context.webbyVanderquackMysteryEnthusiast);
                    context.player1.clickCard(context.basilPracticedDetective);
                    context.player1.clickPrompt('Done');

                    expect(context.webbyVanderquackMysteryEnthusiast).toBeInZone('hand');
                    expect(context.basilPracticedDetective).toBeInZone('hand');
                    expect(context.peteGamesReferee).toBeInZone('discard');
                    expect(context.player1.hand.length).toBe(2);
                    expect(context.player1.hand).toContain(context.webbyVanderquackMysteryEnthusiast);
                    expect(context.player1.hand).toContain(context.basilPracticedDetective);
                    expect(context.ladyMissParkAvenue).toBeInZone('character');
                    expect(context.ladyElegantSpaniel).toBeInZone('shift');
                });
            });

            describe('when there are no valid targets in discard', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['lady_elegant spaniel'],
                            hand: ['lady_miss park avenue'],
                            discard: ['belle_accomplished mystic', 'pete_games referee'],
                            inkwell: ['elsa_snow queen', 'doc_bold knight', 'captain hook_forceful duelist']
                        },
                        player2: {
                        }
                    });
                });

                it('allows resolving the optional trigger without returning any cards', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.ladyMissParkAvenue);
                    context.player1.clickPrompt('Play Lady with Shift');
                    context.player1.clickCard(context.ladyElegantSpaniel);

                    expect(context.belleAccomplishedMystic).toBeInZone('discard');
                    expect(context.peteGamesReferee).toBeInZone('discard');
                    expect(context.player1.hand.length).toBe(0);
                    expect(context.ladyMissParkAvenue).toBeInZone('character');
                });
            });
        });
    });
});