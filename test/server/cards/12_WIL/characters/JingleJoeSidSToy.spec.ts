describe('Jingle Joe Sid\'s Toy', function () {
    integration(function (contextRef) {
        describe('[Turn Out the Light] - chosen character gains Evasive when another Toy is banished during your turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'jingle joe_sid\'s toy',
                            'jessie_lively cowgirl',  // Toy 3/3 — will be banished
                            'elsa_snow queen'          // target for Evasive
                        ],
                        inkwell: 5
                    },
                    player2: {
                        character: [{ card: 'pete_games referee', exerted: true }]  // 3S — banishes Jessie
                    }
                });
            });

            it('should grant Evasive to a chosen character when a Toy is banished', function () {
                const { context } = contextRef;

                // Player1 challenges Pete with Jessie (Toy)
                context.player1.clickCard(context.jessieLivelyCowgirl);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);

                // Jessie (3W) takes 3 damage → banished; Jingle Joe's ability triggers
                expect(context.jessieLivelyCowgirl).toBeInZone('discard');

                // Choose a character to gain Evasive
                expect(context.player1).toBeAbleToSelectAllOf([context.elsaSnowQueen, context.jingleJoeSidsToy]);
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen.hasSomeKeyword('evasive')).toBeTrue();
            });
        });

        describe('[Turn Out the Light] - does NOT trigger when a non-Toy is banished', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'jingle joe_sid\'s toy',
                            'elsa_snow queen'  // non-Toy, 2/3
                        ],
                        inkwell: 5
                    },
                    player2: {
                        character: [{ card: 'pete_games referee', exerted: true }]  // 3S — banishes Elsa
                    }
                });
            });

            it('should NOT trigger when a non-Toy character is banished', function () {
                const { context } = contextRef;

                // Player1 challenges Pete with Elsa (non-Toy)
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);

                // Elsa (3W) is banished — not a Toy, so Jingle Joe should NOT trigger
                expect(context.elsaSnowQueen).toBeInZone('discard');

                // Jingle Joe is still in play, no prompt appeared
                expect(context.jingleJoeSidsToy).toBeInZone('character');
            });
        });
    });
});
