describe('Pluto Vigilant Traveler', function () {
    integration(function (contextRef) {
        describe('[Beware of Dog] - chosen opposing character gets -1 Strength when condition met', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['elsa_snow queen'],
                        character: ['pluto_vigilant traveler'],
                        inkwell: 10
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should give -1 Strength to chosen opposing character when another char was played', function () {
                const { context } = contextRef;

                const peteBaseStrength = context.peteGamesReferee.getStrength();

                // Play Elsa first (another character played this turn)
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Play Elsa');

                // Quest with Pluto — condition met (Elsa was played this turn)
                context.player1.clickCard(context.plutoVigilantTraveler);
                context.player1.clickPrompt('Quest');

                // Choose Pete to get -1 Strength
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.peteGamesReferee.getStrength()).toBe(peteBaseStrength - 1);
            });
        });

        describe('[Beware of Dog] - no effect when no other character was played', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['pluto_vigilant traveler'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should not trigger when no other character was played this turn', function () {
                const { context } = contextRef;

                const peteBaseStrength = context.peteGamesReferee.getStrength();

                // Quest with Pluto — no other char played this turn
                context.player1.clickCard(context.plutoVigilantTraveler);
                context.player1.clickPrompt('Quest');

                // No selection prompt — condition not met
                expect(context.peteGamesReferee.getStrength()).toBe(peteBaseStrength);
            });
        });

        describe('[Beware of Dog] - effect expires at start of next turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['elsa_snow queen'],
                        character: ['pluto_vigilant traveler'],
                        inkwell: 10
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should restore Strength at the start of player1\'s next turn', function () {
                const { context } = contextRef;

                const peteBaseStrength = context.peteGamesReferee.getStrength();

                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Play Elsa');

                context.player1.clickCard(context.plutoVigilantTraveler);
                context.player1.clickPrompt('Quest');

                context.player1.clickCard(context.peteGamesReferee);

                expect(context.peteGamesReferee.getStrength()).toBe(peteBaseStrength - 1);

                // End turn — pass both players
                context.player1.passAction();
                context.player2.passAction();

                // Start of player1's next turn — effect expires
                expect(context.peteGamesReferee.getStrength()).toBe(peteBaseStrength);
            });
        });
    });
});
