describe('Bend to My Will', function() {
    integration(function(contextRef) {
        describe('Bend to My Will\'s ability, Each opponent discards all cards in their hand.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['bend to my will', 'basil_practiced detective'],
                        inkwell: 7
                    },
                    player2: {
                        hand: ['be prepared', 'mother knows best', 'tinker bell_giant fairy']
                    }
                });
            });

            it('should make the opponent discard all cards in their hand', function () {
                const { context } = contextRef;

                const initialPlayer2HandSize = context.player2.hand.length;
                expect(initialPlayer2HandSize).toBe(3);

                // Save references to opponent's cards
                const opponentCard1 = context.bePrepared;
                const opponentCard2 = context.motherKnowsBest;
                const opponentCard3 = context.tinkerBellGiantFairy;

                // Play Bend to My Will
                context.player1.clickCard(context.bendToMyWill);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Bend to My Will',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Bend to My Will');

                // discardEntireHand automatically discards all cards without prompting
                // Verify all opponent cards were automatically discarded
                expect(opponentCard1).toBeInZone('discard');
                expect(opponentCard2).toBeInZone('discard');
                expect(opponentCard3).toBeInZone('discard');
                expect(context.player2.hand.length).toBe(0);

                // Verify the action card is in discard
                expect(context.bendToMyWill).toBeInZone('discard');
            });


            it('should only affect opponent\'s hand, not player\'s own hand', function () {
                const { context } = contextRef;

                const initialPlayer1HandSize = context.player1.hand.length;

                // Play Bend to My Will
                context.player1.clickCard(context.bendToMyWill);
                context.player1.clickPrompt('Play Bend to My Will');

                // discardEntireHand automatically discards all opponent cards
                // Verify player 1's hand is only reduced by the card played
                expect(context.player1.hand.length).toBe(initialPlayer1HandSize - 1);

                // Verify player 2's hand is empty (all cards automatically discarded)
                expect(context.player2.hand.length).toBe(0);
            });
        });

        describe('when opponent has no cards in hand', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['bend to my will'],
                        inkwell: ['elsa_snow queen', 'basil_practiced detective', 'doc_bold knight', 'pete_games referee', 'jasmine_queen of agrabah', 'fire the cannons!', 'smash']
                    },
                    player2: {
                        hand: []
                    }
                });
            });

            it('should allow playing the card but have no effect', function () {
                const { context } = contextRef;

                expect(context.player2.hand.length).toBe(0);

                // Play Bend to My Will
                context.player1.clickCard(context.bendToMyWill);
                context.player1.clickPrompt('Play Bend to My Will');

                // Opponent should not be prompted (no cards to discard)
                expect(context.player2).not.toHavePrompt('Choose a card to discard for Bend to My Will\'s effect');

                // Verify opponent still has no cards
                expect(context.player2.hand.length).toBe(0);

                // Verify the action card is in discard
                expect(context.bendToMyWill).toBeInZone('discard');
            });
        });
    });
});
