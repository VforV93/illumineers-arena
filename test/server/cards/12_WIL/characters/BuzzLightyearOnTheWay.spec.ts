describe('Buzz Lightyear On the Way', function () {
    integration(function (contextRef) {
        describe('[Secret Mission] - draw and discard when paying 2 or less to play non-character', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['buzz lightyear_on the way'],
                        hand: ['inner strength', 'elsa_snow queen'],
                        deck: ['pete_games referee'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should trigger when playing a non-character with cost 2 or less', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                // Play Inner Strength (cost 1, action/non-character)
                context.player1.clickCard(context.innerStrength);
                context.player1.clickPrompt('Play Inner Strength');

                // Inner Strength chooseModalEffects — choose +1 STR first, then draw
                context.player1.clickPrompt('Chosen character gets +1 <STRENGTH> this turn');
                context.player1.clickCard(context.buzzLightyearOnTheWay);
                context.player1.clickPrompt('Draw a card');

                // [Secret Mission] fires: draw 1 card (deck may be empty; Secret Mission discard still occurs)
                // then discard 1 card
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen).toBeInZone('discard');
                // Net: -1 (played Inner Strength) + 1 (drew via modal) - 1 (discarded Elsa) = initialHandSize - 1
                expect(context.player1.hand.length).toBe(initialHandSize - 1 + 1 - 1);
            });
        });

        describe('[Secret Mission] - does not trigger when paying 3+ ink for non-character', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['buzz lightyear_on the way'],
                        hand: ['ghostly tale'],
                        deck: ['pete_games referee'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should not trigger when paying 3 or more ink for a non-character', function () {
                const { context } = contextRef;

                // Ghostly Tale costs 4 ink — exceeds the ≤2 threshold
                context.player1.clickCard(context.ghostlyTale);
                context.player1.clickPrompt('Play Ghostly Tale');

                // No Secret Mission trigger — cost was 4
                expect(context.peteGamesReferee).toBeInZone('deck');
            });
        });

        describe('[World\'s Greatest Toy] - deals 1 damage to opposing damaged character', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['buzz lightyear_on the way'],
                        hand: ['mr. incredible_bob parr'],
                        inkwell: 5
                    },
                    player2: {
                        character: [{ card: 'pete_games referee', damage: 1 }]
                    }
                });
            });

            it('should deal 1 damage to chosen opposing damaged character when playing a cheap character', function () {
                const { context } = contextRef;

                const peteDamageBefore = context.peteGamesReferee.damage;

                // Play Mr. Incredible (cost 1, character)
                context.player1.clickCard(context.mrIncredibleBobParr);
                context.player1.clickPrompt('Play Mr. Incredible');

                // [World's Greatest Toy] — Pete is a legal target (damaged), target prompt shows directly
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.peteGamesReferee.damage).toBe(peteDamageBefore + 1);
            });

            it('should not allow passing — effect is mandatory when a valid target exists', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.mrIncredibleBobParr);
                context.player1.clickPrompt('Play Mr. Incredible');

                // Effect is mandatory: no 'Pass' or 'Choose nothing' prompt should be available
                expect(context.player1).not.toHavePrompt('Pass');
                expect(context.player1).not.toHavePrompt('Choose nothing');
            });
        });

        describe('[World\'s Greatest Toy] - does not trigger without opposing damaged character', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['buzz lightyear_on the way'],
                        hand: ['mr. incredible_bob parr'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should not trigger when no opposing damaged character exists', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.mrIncredibleBobParr);
                context.player1.clickPrompt('Play Mr. Incredible');

                // Pete is undamaged — World's Greatest Toy has no legal targets, doesn't trigger
                expect(context.peteGamesReferee.damage).toBe(0);
            });
        });
    });
});
