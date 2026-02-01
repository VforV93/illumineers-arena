describe('Scrooge\'s Counting House - Ebenezer\'s Office', function() {
    integration(function(contextRef) {
        describe('can be played from hand and boost ability can be executed immediately', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['scrooge\'s counting house_ebenezer\'s office'],
                        deck: ['basil_practiced detective', 'pete_games referee'],
                        inkwell: 8
                    },
                    player2: {}
                });
            });

            it('should allow playing the location from hand', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.scroogesCountingHouseEbenezersOffice);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Scrooge\'s Counting House',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Scrooge\'s Counting House');

                expect(context.scroogesCountingHouseEbenezersOffice).toBeInZone('location');
            });

            it('should allow using Boost when location is in play', function () {
                const { context } = contextRef;

                const initialDeckSize = context.player1.deck.length;
                context.player1.clickCard(context.scroogesCountingHouseEbenezersOffice);
                context.player1.clickPrompt('Play Scrooge\'s Counting House');

                context.player1.clickCard(context.scroogesCountingHouseEbenezersOffice);
                expect(context.player1).toHaveEnabledPromptButton('[Boost] 2<INK_COST>');
                context.player1.clickPrompt('[Boost] 2<INK_COST>');

                expect(context.scroogesCountingHouseEbenezersOffice.numberOfCardsUnder()).toBe(1);
                expect(context.player1.deck.length).toBe(initialDeckSize - 1);
            });
        });

        describe('characters can move in', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['doc_bold knight'],
                        location: ['scrooge\'s counting house_ebenezer\'s office']
                    },
                    player2: {}
                });
            });

            it('should allow a character to move to the location', function () {
                const { context } = contextRef;

                expect(context.scroogesCountingHouseEbenezersOffice.charactersIn.length).toBe(0);

                // Move Doc to the location (move cost 1)
                context.player1.clickCard(context.docBoldKnight);
                expect(context.player1).toHaveEnabledPromptButton('Move to Location');
                context.player1.clickPrompt('Move to Location');
                expect(context.player1).toBeAbleToSelectExactly([context.scroogesCountingHouseEbenezersOffice]);
                context.player1.clickCard(context.scroogesCountingHouseEbenezersOffice);

                expect(context.scroogesCountingHouseEbenezersOffice.charactersIn).toContain(context.docBoldKnight);
            });
        });

        describe('GOOD BUSINESS - willpower and quest value for cards under', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        location: [
                            {
                                card: 'scrooge\'s counting house_ebenezer\'s office',
                                charactersIn: []
                            }
                        ],
                        deck: ['basil_practiced detective', 'pete_games referee'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('when no cards are under, base willpower is 4 and quest value is 1', function () {
                const { context } = contextRef;

                expect(context.scroogesCountingHouseEbenezersOffice.getWillpower()).toBe(4);
                expect(context.scroogesCountingHouseEbenezersOffice.getQuestValue()).toBe(1);
            });

            it('when 1 card is under, willpower and quest value are +1', function () {
                const { context } = contextRef;

                // Use Boost to put one card under (need 2 ink)
                context.player1.clickCard(context.scroogesCountingHouseEbenezersOffice);
                context.player1.clickPrompt('[Boost] 2<INK_COST>');

                expect(context.scroogesCountingHouseEbenezersOffice.numberOfCardsUnder()).toBe(1);
                expect(context.scroogesCountingHouseEbenezersOffice.getWillpower()).toBe(5);
                expect(context.scroogesCountingHouseEbenezersOffice.getQuestValue()).toBe(2);
            });

            it('when 2 cards are under, willpower and quest value are +2', function () {
                const { context } = contextRef;

                // Use Boost once (limit per round), then manually put another card under for testing
                context.player1.clickCard(context.scroogesCountingHouseEbenezersOffice);
                context.player1.clickPrompt('[Boost] 2<INK_COST>');

                expect(context.scroogesCountingHouseEbenezersOffice.numberOfCardsUnder()).toBe(1);

                // Manually put a second card under from deck to test +2 stats
                const topDeckCard = context.player1.deck[0];
                topDeckCard.addCardUnder(context.scroogesCountingHouseEbenezersOffice);
                context.game.resolveGameState(true);

                expect(context.scroogesCountingHouseEbenezersOffice.numberOfCardsUnder()).toBe(2);
                expect(context.scroogesCountingHouseEbenezersOffice.getWillpower()).toBe(6);
                expect(context.scroogesCountingHouseEbenezersOffice.getQuestValue()).toBe(3);
            });
        });

        describe('location can be challenged by opposing character and does not damage challenger', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        location: ['scrooge\'s counting house_ebenezer\'s office']
                    },
                    player2: {
                        character: [{ card: 'doc_bold knight', exerted: false }]
                    }
                });
            });

            it('opposing character can challenge the location and takes no damage', function () {
                const { context } = contextRef;

                const locationInitialDamage = context.scroogesCountingHouseEbenezersOffice.damage;
                const challengerInitialDamage = context.docBoldKnight.damage;

                // Player2 challenges the location with Doc (strength 1)
                context.player1.passAction();
                context.player2.clickCard(context.docBoldKnight);
                expect(context.player2).toHaveEnabledPromptButtons([
                    'Challenge',
                    'Quest',
                    'Cancel'
                ]);
                context.player2.clickPrompt('Challenge');
                expect(context.player2).toBeAbleToSelectExactly([context.scroogesCountingHouseEbenezersOffice]);
                context.player2.clickCard(context.scroogesCountingHouseEbenezersOffice);

                // Location should have taken damage (Doc's strength = 1)
                expect(context.scroogesCountingHouseEbenezersOffice.damage).toBe(locationInitialDamage + 1);
                // Challenging character should take no damage when challenging a location
                expect(context.docBoldKnight.damage).toBe(challengerInitialDamage);
            });
        });
    });
});
