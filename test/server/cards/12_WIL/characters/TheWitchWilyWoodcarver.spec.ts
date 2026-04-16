describe('The Witch Wily Woodcarver', function () {
    integration(function (contextRef) {
        describe('[Unsatisfied Customers] - opponent loses 1 lore when The Witch is challenged', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'the witch_wily woodcarver', exerted: true }]
                    },
                    player2: {
                        character: ['pete_games referee'],
                        lore: 5
                    }
                });
            });

            it('should make the challenger lose 1 lore when The Witch is challenged', function () {
                const { context } = contextRef;

                const initialPlayer2Lore = context.player2.lore;

                context.player1.passAction();

                context.player2.clickCard(context.peteGamesReferee);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.theWitchWilyWoodcarver);

                // [Unsatisfied Customers]: player2 (challenger) loses 1 lore
                expect(context.player2.lore).toBe(initialPlayer2Lore - 1);
            });
        });

        describe('[Unsatisfied Customers] - does NOT trigger when another character is challenged', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            { card: 'the witch_wily woodcarver', exerted: true },
                            { card: 'elsa_snow queen', exerted: true }
                        ]
                    },
                    player2: {
                        character: ['pete_games referee'],
                        lore: 5
                    }
                });
            });

            it('should not trigger when a different character is challenged', function () {
                const { context } = contextRef;

                const initialPlayer2Lore = context.player2.lore;

                context.player1.passAction();

                // Player2 challenges Elsa, not The Witch
                context.player2.clickCard(context.peteGamesReferee);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.elsaSnowQueen);

                // No lore loss — The Witch was not challenged
                expect(context.player2.lore).toBe(initialPlayer2Lore);
            });
        });
    });
});
