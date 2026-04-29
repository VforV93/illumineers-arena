describe('Simba Fighting Prince', function () {
    integration(function (contextRef) {
        describe('[STEP DOWN OR FIGHT] When you play this character', function () {
            describe('when choosing to draw 2 then discard 2', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['simba_fighting prince', 'elsa_snow queen', 'doc_bold knight'],
                            deck: ['basil_practiced detective', 'pete_games referee'],
                            inkwell: 10
                        },
                        player2: {}
                    });
                });

                it('should draw 2 cards then discard 2 cards', function () {
                    const { context } = contextRef;

                    const initialHandSize = context.player1.hand.length;
                    const initialDeckSize = context.player1.deck.length;

                    context.player1.clickCard(context.simbaFightingPrince);
                    context.player1.clickPrompt('Play Simba');
                    context.player1.clickPrompt('Trigger');

                    context.player1.clickPrompt('Draw 2 cards, then choose and discard 2 cards');

                    // Should have drawn 2 cards
                    expect(context.player1.hand.length).toBe(initialHandSize - 1 + 2); // -1 Simba + 2 drawn

                    // Select 2 cards to discard
                    context.player1.clickCard(context.elsaSnowQueen);
                    context.player1.clickCard(context.docBoldKnight);
                    context.player1.clickPrompt('Done');

                    expect(context.elsaSnowQueen).toBeInZone('discard');
                    expect(context.docBoldKnight).toBeInZone('discard');
                    // Net: started with 3 in hand, -1 Simba, +2 draw, -2 discard = 2 remaining
                    expect(context.player1.hand.length).toBe(2);
                    expect(context.player1.deck.length).toBe(initialDeckSize - 2);
                });
            });

            describe('when choosing to deal 2 damage', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['simba_fighting prince'],
                            inkwell: 10
                        },
                        player2: {
                            character: ['elsa_snow queen']
                        }
                    });
                });

                it('should deal 2 damage to chosen character', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.simbaFightingPrince);
                    context.player1.clickPrompt('Play Simba');
                    context.player1.clickPrompt('Trigger');

                    context.player1.clickPrompt('Deal 2 damage to chosen character');

                    context.player1.clickCard(context.elsaSnowQueen);

                    expect(context.elsaSnowQueen.damage).toBe(2);
                    expect(context.simbaFightingPrince).toBeInZone('character');
                });
            });
        });

        describe('[STEP DOWN OR FIGHT] Whenever this character banishes another character in a challenge', function () {
            describe('when Simba banishes a character in a challenge', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['simba_fighting prince']
                        },
                        player2: {
                            character: [
                                { card: 'elsa_snow queen', exerted: true },
                                'pete_games referee'
                            ]
                        }
                    });
                });

                it('should deal 2 damage to chosen character when triggered', function () {
                    const { context } = contextRef;

                    // Simba (S:5) challenges Elsa (W:3) — Elsa is banished
                    context.player1.clickCard(context.simbaFightingPrince);
                    context.player1.clickPrompt('Challenge');
                    context.player1.clickCard(context.elsaSnowQueen);

                    expect(context.elsaSnowQueen).toBeInZone('discard');

                    context.player1.clickPrompt('Trigger');
                    context.player1.clickPrompt('Deal 2 damage to chosen character');
                    context.player1.clickCard(context.peteGamesReferee);

                    expect(context.peteGamesReferee.damage).toBe(2);
                });
            });
        });
    });
});
