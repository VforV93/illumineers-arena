describe('Beyond the Horizon', function() {
    integration(function(contextRef) {
        describe('when choosing both players', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['beyond the horizon', 'doc_bold knight', 'smash'],
                        inkwell: 7,
                        deck: ['elsa_snow queen', 'pete_games referee', 'fire the cannons!', 'hades_looking for a deal', 'mickey mouse_giant mouse']
                    },
                    player2: {
                        hand: ['be prepared', 'tinker bell_giant fairy'],
                        deck: ['basil_practiced detective', 'pete_games referee', 'baymax_armored companion', 'captain hook_forceful duelist']
                    }
                });
            });

            it('makes each chosen player discard their hand and draw 3 cards', function () {
                const { context } = contextRef;

                const player1Card1 = context.docBoldKnight;
                const player1Card2 = context.smash;
                const player2Card1 = context.bePrepared;
                const player2Card2 = context.tinkerBellGiantFairy;

                const initialP1Deck = context.player1.deck.length;
                const initialP2Deck = context.player2.deck.length;

                context.player1.clickCard(context.beyondTheHorizon);
                context.player1.clickPrompt('Play Beyond the Horizon');
                expect(context.player1).toHaveExactPromptButtons([
                    'Only You',
                    'Only Opponent',
                    'Both'
                ]);
                context.player1.clickPrompt('Both');

                expect(player1Card1).toBeInZone('discard');
                expect(player1Card2).toBeInZone('discard');
                expect(player2Card1).toBeInZone('discard');
                expect(player2Card2).toBeInZone('discard');

                expect(context.player1.hand.length).toBe(3);
                expect(context.player2.hand.length).toBe(3);
                expect(context.player1.deck.length).toBe(initialP1Deck - 3);
                expect(context.player2.deck.length).toBe(initialP2Deck - 3);
            });
        });

        describe('when choosing only yourself', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['beyond the horizon', 'doc_bold knight'],
                        inkwell: 7,
                        deck: ['elsa_snow queen', 'pete_games referee', 'fire the cannons!', 'hades_looking for a deal']
                    },
                    player2: {
                        hand: ['be prepared', 'tinker bell_giant fairy'],
                        deck: ['basil_practiced detective', 'pete_games referee', 'baymax_armored companion']
                    }
                });
            });

            it('only affects the selected player', function () {
                const { context } = contextRef;

                const opponentHandSize = context.player2.hand.length;
                const initialP1Deck = context.player1.deck.length;

                context.player1.clickCard(context.beyondTheHorizon);
                context.player1.clickPrompt('Play Beyond the Horizon');
                context.player1.clickPrompt('Only You');

                expect(context.player1.hand.length).toBe(3);
                expect(context.player2.hand.length).toBe(opponentHandSize);
                expect(context.player1.deck.length).toBe(initialP1Deck - 3);
                expect(context.bePrepared).toBeInZone('hand');
                expect(context.tinkerBellGiantFairy).toBeInZone('hand');
            });
        });

        describe('when choosing only the opponent', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['beyond the horizon', 'doc_bold knight'],
                        inkwell: 7,
                        deck: ['elsa_snow queen', 'pete_games referee', 'fire the cannons!', 'hades_looking for a deal']
                    },
                    player2: {
                        hand: ['be prepared', 'tinker bell_giant fairy', 'smash'],
                        deck: ['basil_practiced detective', 'pete_games referee', 'baymax_armored companion', 'captain hook_forceful duelist']
                    }
                });
            });

            it('only affects the opponent', function () {
                const { context } = contextRef;

                const player1HandSize = context.player1.hand.length;
                const initialP2Deck = context.player2.deck.length;
                const opponentCard1 = context.bePrepared;
                const opponentCard2 = context.tinkerBellGiantFairy;
                const opponentCard3 = context.smash;

                context.player1.clickCard(context.beyondTheHorizon);
                context.player1.clickPrompt('Play Beyond the Horizon');
                context.player1.clickPrompt('Only Opponent');

                expect(context.player1.hand.length).toBe(player1HandSize - 1);
                expect(context.player2.hand.length).toBe(3);
                expect(context.player2.deck.length).toBe(initialP2Deck - 3);
                expect(opponentCard1).toBeInZone('discard');
                expect(opponentCard2).toBeInZone('discard');
                expect(opponentCard3).toBeInZone('discard');
            });
        });
    });
});
