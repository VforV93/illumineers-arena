describe('You\'re Welcome', function() {
    integration(function(contextRef) {
        describe('when targeting an opponent\'s character', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['you\'re welcome'],
                        inkwell: 4
                    },
                    player2: {
                        character: ['doc_bold knight'],
                        deck: ['basil_practiced detective', 'pete_games referee', 'elsa_snow queen']
                    }
                });
            });

            it('should shuffle the character into their owner\'s deck and that player draws 2 cards', function () {
                const { context } = contextRef;

                const initialP2DeckSize = context.player2.deck.length;
                const initialP2HandSize = context.player2.hand.length;

                // Play You're Welcome
                context.player1.clickCard(context.youreWelcome);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play You\'re Welcome',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play You\'re Welcome');

                // Should be able to select the character
                expect(context.player1).toBeAbleToSelectExactly([context.docBoldKnight]);
                context.player1.clickCard(context.docBoldKnight);

                // Character should be shuffled into deck, then player draws 2
                // The character might be in deck or in hand (if it was one of the 2 cards drawn)
                const docInDeck = context.docBoldKnight.zoneName === 'deck';
                const docInHand = context.docBoldKnight.zoneName === 'hand';
                expect(docInDeck || docInHand).toBeTrue();

                // Player 2 should have drawn 2 cards
                expect(context.player2.hand.length).toBe(initialP2HandSize + 2);

                // Total cards (deck + hand) should have increased by 1 (the shuffled character)
                expect(context.player2.deck.length + context.player2.hand.length).toBe(initialP2DeckSize + initialP2HandSize + 1);

                // Song should be in discard
                expect(context.youreWelcome).toBeInZone('discard');
            });
        });

        describe('when targeting own character', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['you\'re welcome'],
                        character: ['basil_practiced detective'],
                        deck: ['doc_bold knight', 'pete_games referee'],
                        inkwell: 4
                    },
                    player2: {
                    }
                });
            });

            it('should shuffle own character into deck and draw 2 cards', function () {
                const { context } = contextRef;

                const initialP1DeckSize = context.player1.deck.length;
                const initialP1HandSize = context.player1.hand.length;

                // Play You're Welcome
                context.player1.clickCard(context.youreWelcome);
                context.player1.clickPrompt('Play You\'re Welcome');

                // Should be able to select own character
                expect(context.player1).toBeAbleToSelectExactly([context.basilPracticedDetective]);
                context.player1.clickCard(context.basilPracticedDetective);

                // Character should be shuffled into deck, then player draws 2
                // The character might be in deck or in hand (if it was one of the 2 cards drawn)
                const basilInDeck = context.basilPracticedDetective.zoneName === 'deck';
                const basilInHand = context.basilPracticedDetective.zoneName === 'hand';
                expect(basilInDeck || basilInHand).toBeTrue();

                // Player 1 should have drawn 2 cards (net +1 since they played the song)
                expect(context.player1.hand.length).toBe(initialP1HandSize + 1); // -1 for song, +2 for draw

                // Total cards (deck + hand) should reflect: initial - 1 (song played) + 1 (character shuffled in) = initial
                expect(context.player1.deck.length + context.player1.hand.length).toBe(initialP1DeckSize + initialP1HandSize);

                // Song should be in discard
                expect(context.youreWelcome).toBeInZone('discard');
            });
        });

        describe('when targeting an item', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['you\'re welcome'],
                        inkwell: 4
                    },
                    player2: {
                        item: ['amethyst chromicon'],
                        deck: ['basil_practiced detective', 'pete_games referee']
                    }
                });
            });

            it('should shuffle the item into their owner\'s deck and that player draws 2 cards', function () {
                const { context } = contextRef;

                const initialP2DeckSize = context.player2.deck.length;
                const initialP2HandSize = context.player2.hand.length;

                // Play You're Welcome
                context.player1.clickCard(context.youreWelcome);
                context.player1.clickPrompt('Play You\'re Welcome');

                // Should be able to select the item
                expect(context.player1).toBeAbleToSelectExactly([context.amethystChromicon]);
                context.player1.clickCard(context.amethystChromicon);

                // Item should be shuffled into deck, then player draws 2
                // The item might be in deck or in hand (if it was one of the 2 cards drawn)
                const itemInDeck = context.amethystChromicon.zoneName === 'deck';
                const itemInHand = context.amethystChromicon.zoneName === 'hand';
                expect(itemInDeck || itemInHand).toBeTrue();

                // Player 2 should have drawn 2 cards
                expect(context.player2.hand.length).toBe(initialP2HandSize + 2);

                // Total cards (deck + hand) should have increased by 1 (the shuffled item)
                expect(context.player2.deck.length + context.player2.hand.length).toBe(initialP2DeckSize + initialP2HandSize + 1);

                // Song should be in discard
                expect(context.youreWelcome).toBeInZone('discard');
            });
        });

        describe('when targeting a location', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['you\'re welcome'],
                        inkwell: 4
                    },
                    player2: {
                        location: ['the library_a gift for belle'],
                        deck: ['basil_practiced detective', 'pete_games referee']
                    }
                });
            });

            it('should shuffle the location into their owner\'s deck and that player draws 2 cards', function () {
                const { context } = contextRef;

                const initialP2DeckSize = context.player2.deck.length;
                const initialP2HandSize = context.player2.hand.length;

                // Play You're Welcome
                context.player1.clickCard(context.youreWelcome);
                context.player1.clickPrompt('Play You\'re Welcome');

                // Should be able to select the location
                expect(context.player1).toBeAbleToSelectExactly([context.theLibraryAGiftForBelle]);
                context.player1.clickCard(context.theLibraryAGiftForBelle);

                // Location should be shuffled into deck, then player draws 2
                // The location might be in deck or in hand (if it was one of the 2 cards drawn)
                const locationInDeck = context.theLibraryAGiftForBelle.zoneName === 'deck';
                const locationInHand = context.theLibraryAGiftForBelle.zoneName === 'hand';
                expect(locationInDeck || locationInHand).toBeTrue();

                // Player 2 should have drawn 2 cards
                expect(context.player2.hand.length).toBe(initialP2HandSize + 2);

                // Total cards (deck + hand) should have increased by 1 (the shuffled location)
                expect(context.player2.deck.length + context.player2.hand.length).toBe(initialP2DeckSize + initialP2HandSize + 1);

                // Song should be in discard
                expect(context.youreWelcome).toBeInZone('discard');
            });
        });

        describe('when there are multiple valid targets', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['you\'re welcome'],
                        character: ['basil_practiced detective'],
                        inkwell: 4
                    },
                    player2: {
                        character: ['doc_bold knight'],
                        item: ['emerald chromicon'],
                        location: ['the library_a gift for belle'],
                        deck: ['pete_games referee', 'elsa_snow queen']
                    }
                });
            });

            it('should allow choosing from all characters, items, and locations in play', function () {
                const { context } = contextRef;

                // Play You're Welcome
                context.player1.clickCard(context.youreWelcome);
                context.player1.clickPrompt('Play You\'re Welcome');

                // Should be able to select any character, item, or location
                expect(context.player1).toBeAbleToSelectExactly([
                    context.basilPracticedDetective,
                    context.docBoldKnight,
                    context.emeraldChromicon,
                    context.theLibraryAGiftForBelle
                ]);
            });
        });

        describe('when there are no valid targets in play', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['you\'re welcome'],
                        inkwell: 4
                    },
                    player2: {
                        deck: ['basil_practiced detective', 'pete_games referee']
                    }
                });
            });

            it('should allow playing the song but no one draws cards', function () {
                const { context } = contextRef;

                const initialP1HandSize = context.player1.hand.length;
                const initialP2HandSize = context.player2.hand.length;
                const initialP1DeckSize = context.player1.deck.length;
                const initialP2DeckSize = context.player2.deck.length;

                // Play You're Welcome
                context.player1.clickCard(context.youreWelcome);
                context.player1.clickPrompt('Play You\'re Welcome');

                // Song should be in discard
                expect(context.youreWelcome).toBeInZone('discard');

                // No one should have drawn cards (no valid targets to shuffle)
                expect(context.player1.hand.length).toBe(initialP1HandSize - 1); // -1 for playing the song
                expect(context.player2.hand.length).toBe(initialP2HandSize);

                // Deck sizes should remain unchanged
                expect(context.player1.deck.length).toBe(initialP1DeckSize);
                expect(context.player2.deck.length).toBe(initialP2DeckSize);
            });
        });
    });
});

