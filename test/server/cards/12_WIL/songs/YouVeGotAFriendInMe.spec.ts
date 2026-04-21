describe('You\'ve Got a Friend in Me', function () {
    integration(function (contextRef) {
        describe('puts up to 2 Toy characters from top 4 into hand', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['you\'ve got a friend in me'],
                        deck: ['woody_leader of the toys', 'rc_remote-controlled car', 'elsa_snow queen', 'doc_bold knight'],
                        inkwell: 3
                    },
                    player2: {}
                });
            });

            it('should put up to 2 Toy characters from top 4 cards into hand', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;
                const initialDeckSize = context.player1.deck.length;

                context.player1.clickCard(context.youveGotAFriendInMe);
                context.player1.clickPrompt('Play You\'ve Got a Friend in Me');

                // Display shows top 4 cards — select both Toy characters
                expect(context.player1).toHaveExactDisplayPromptCards({
                    selectable: [context.woodyLeaderOfTheToys, context.rcRemotecontrolledCar],
                    invalid: [context.elsaSnowQueen, context.docBoldKnight]
                });

                context.player1.clickCardInDisplayCardPrompt(context.woodyLeaderOfTheToys);
                context.player1.clickCardInDisplayCardPrompt(context.rcRemotecontrolledCar);
                context.player1.clickPrompt('Done');
                context.player1.chooseCardOrder();

                expect(context.woodyLeaderOfTheToys).toBeInZone('hand');
                expect(context.rcRemotecontrolledCar).toBeInZone('hand');
                expect(context.elsaSnowQueen).toBeInZone('deck');
                expect(context.docBoldKnight).toBeInZone('deck');

                // 4 taken from deck, 2 Toys go to hand, 2 remaining returned to bottom
                expect(context.player1.deck.length).toBe(initialDeckSize - 2);
                expect(context.player1.hand.length).toBe(initialHandSize - 1 + 2);
            });
        });

        describe('can take 0 Toy characters (skip all)', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['you\'ve got a friend in me'],
                        deck: ['woody_leader of the toys', 'elsa_snow queen', 'doc_bold knight', 'pete_games referee'],
                        inkwell: 3
                    },
                    player2: {}
                });
            });

            it('should put all 4 cards on the bottom when no Toy is selected', function () {
                const { context } = contextRef;

                const initialDeckSize = context.player1.deck.length;

                context.player1.clickCard(context.youveGotAFriendInMe);
                context.player1.clickPrompt('Play You\'ve Got a Friend in Me');

                context.player1.clickPrompt('Take nothing');

                // All 4 cards go to the bottom of the deck
                expect(context.player1.deck.length).toBe(initialDeckSize);
                expect(context.woodyLeaderOfTheToys).toBeInZone('deck');
            });
        });

        describe('non-Toy characters in top 4 cannot be selected', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['you\'ve got a friend in me'],
                        deck: ['elsa_snow queen', 'doc_bold knight', 'pete_games referee', 'basil_practiced detective'],
                        inkwell: 3
                    },
                    player2: {}
                });
            });

            it('should not allow selecting non-Toy cards from top 4', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.youveGotAFriendInMe);
                context.player1.clickPrompt('Play You\'ve Got a Friend in Me');

                expect(context.player1).toHaveExactDisplayPromptCards({
                    selectable: [],
                    invalid: [context.elsaSnowQueen, context.docBoldKnight, context.peteGamesReferee, context.basilPracticedDetective]
                });

                context.player1.clickPrompt('Take nothing');
            });
        });
    });
});
