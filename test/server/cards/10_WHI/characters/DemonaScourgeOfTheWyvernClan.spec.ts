describe('Demona Scourge Of The Wyvern Clan', function() {
    integration(function(contextRef) {
        describe('Demona\'s when played ability [AD SAXUM COMMUTATE] - exert opposing characters', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['demona_scourge of the wyvern clan'],
                        inkwell: 7
                    },
                    player2: {
                        character: ['doc_bold knight', 'ariel_adventurous collector']
                    }
                });
            });

            it('should exert all opposing characters when played', function () {
                const { context } = contextRef;

                expect(context.docBoldKnight.exerted).toBe(false);
                expect(context.arielAdventurousCollector.exerted).toBe(false);

                // Play Demona
                context.player1.clickCard(context.demonaScourgeOfTheWyvernClan);
                context.player1.clickPrompt('Play Demona');

                // Verify both opposing characters are exerted
                expect(context.demonaScourgeOfTheWyvernClan).toBeInZone('character');
                expect(context.docBoldKnight.exerted).toBe(true);
                expect(context.arielAdventurousCollector.exerted).toBe(true);
            });
        });

        describe('Demona\'s when played ability [AD SAXUM COMMUTATE] - draw cards to 3', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['demona_scourge of the wyvern clan'],
                        deck: ['stitch_rock star', 'elsa_snow queen', 'mickey mouse_brave little prince'],
                        inkwell: 7
                    },
                    player2: {
                        hand: [],
                        deck: ['basil_practiced detective', 'pluto_guard dog', 'mulan_imperial soldier']
                    }
                });
            });

            it('should draw cards for both players until they have 3 in hand', function () {
                const { context } = contextRef;

                // Player1 has 1 card (Demona), Player2 has 0 cards
                expect(context.player1.hand.length).toBe(1);
                expect(context.player2.hand.length).toBe(0);

                // Play Demona
                context.player1.clickCard(context.demonaScourgeOfTheWyvernClan);
                context.player1.clickPrompt('Play Demona');

                // After playing, Player1 should have 3 cards (drew 3 since they had 0 after playing Demona)
                // Player2 should have 3 cards
                expect(context.player1.hand.length).toBe(3);
                expect(context.player2.hand.length).toBe(3);
            });
        });

        describe('Demona\'s when played ability [AD SAXUM COMMUTATE] - players already have 3+ cards', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['demona_scourge of the wyvern clan', 'stitch_rock star', 'elsa_snow queen', 'doc_bold knight'],
                        inkwell: 7
                    },
                    player2: {
                        hand: ['basil_practiced detective', 'pluto_guard dog', 'mulan_imperial soldier'],
                        character: ['ariel_adventurous collector']
                    }
                });
            });

            it('should not draw cards if players already have 3 or more cards', function () {
                const { context } = contextRef;

                // Player1 has 4 cards, Player2 has 3 cards
                expect(context.player1.hand.length).toBe(4);
                expect(context.player2.hand.length).toBe(3);

                // Play Demona
                context.player1.clickCard(context.demonaScourgeOfTheWyvernClan);
                context.player1.clickPrompt('Play Demona');

                // After playing, Player1 should have 3 cards (4 - 1 from playing)
                // Player2 should still have 3 cards
                expect(context.player1.hand.length).toBe(3);
                expect(context.player2.hand.length).toBe(3);
                expect(context.arielAdventurousCollector.exerted).toBe(true);
            });
        });

        describe('Demona\'s when played ability [AD SAXUM COMMUTATE] - one player needs cards', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['demona_scourge of the wyvern clan', 'stitch_rock star', 'elsa_snow queen'],
                        inkwell: 7
                    },
                    player2: {
                        hand: ['basil_practiced detective'],
                        deck: ['pluto_guard dog', 'mulan_imperial soldier']
                    }
                });
            });

            it('should only draw for the player who needs cards', function () {
                const { context } = contextRef;

                // Player1 has 3 cards, Player2 has 1 card
                expect(context.player1.hand.length).toBe(3);
                expect(context.player2.hand.length).toBe(1);

                // Play Demona
                context.player1.clickCard(context.demonaScourgeOfTheWyvernClan);
                context.player1.clickPrompt('Play Demona');

                // After playing, Player1 should have 3 cards (drew 1 to get back to 3)
                // Player2 should have 3 cards (drew 2)
                expect(context.player1.hand.length).toBe(3);
                expect(context.player2.hand.length).toBe(3);
            });
        });

        describe('Demona\'s constant ability [STONE BY DAY] - cannot ready with 3+ cards', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'demona_scourge of the wyvern clan', exerted: true }],
                        hand: ['stitch_rock star', 'elsa_snow queen', 'doc_bold knight'],
                        deck: ['basil_practiced detective']
                    },
                    player2: {
                        character: ['ariel_adventurous collector']
                    }
                });
            });

            it('should prevent Demona from readying when player has 3 or more cards in hand', function () {
                const { context } = contextRef;

                expect(context.demonaScourgeOfTheWyvernClan.exerted).toBe(true);
                expect(context.player1.hand.length).toBe(3);

                // Pass to next turn - at start of turn player draws (now has 4 cards)
                context.player1.passAction();
                context.player2.passAction();

                // At start of player 1's next turn, player draws a card
                expect(context.player1.hand.length).toBe(4);

                // Demona should still be exerted (can't ready with 3+ cards)
                expect(context.demonaScourgeOfTheWyvernClan.exerted).toBe(true);
            });
        });

        describe('Demona\'s constant ability [STONE BY DAY] - can ready with fewer than 3 cards', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'demona_scourge of the wyvern clan', exerted: true }],
                        hand: ['stitch_rock star']
                    },
                    player2: {
                        character: ['ariel_adventurous collector']
                    }
                });
            });

            it('should allow Demona to ready when player has fewer than 3 cards in hand', function () {
                const { context } = contextRef;

                expect(context.demonaScourgeOfTheWyvernClan.exerted).toBe(true);
                expect(context.player1.hand.length).toBe(1);

                // Pass to next turn - player will draw 1 card (now has 2 total, which is < 3)
                context.player1.passAction();
                context.player2.passAction();

                // At start of player 1's next turn, they have 2 cards, so Demona should ready
                expect(context.player1.hand.length).toBe(2);
                expect(context.demonaScourgeOfTheWyvernClan.exerted).toBe(false);
            });
        });

        describe('Demona\'s constant ability [STONE BY DAY] - stays exerted with exactly 3 cards', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['belle_accomplished mystic']
                    },
                    player2: {
                        character: [{ card: 'demona_scourge of the wyvern clan', exerted: true }],
                        hand: ['stitch_rock star', 'elsa_snow queen', 'doc_bold knight'],
                        deck: ['basil_practiced detective']
                    }
                });
            });

            it('should prevent Demona from readying when player has exactly 3 cards in hand', function () {
                const { context } = contextRef;

                expect(context.demonaScourgeOfTheWyvernClan.exerted).toBe(true);
                expect(context.player2.hand.length).toBe(3);

                // Pass to player 2's turn - at ready phase, player has 3 cards so Demona can't ready
                context.player1.passAction();

                // At start of player 2's turn, after drawing they have 4 cards, Demona should still be exerted
                expect(context.player2.hand.length).toBe(4);
                expect(context.demonaScourgeOfTheWyvernClan.exerted).toBe(true);
            });
        });

        describe('Demona\'s when played ability [AD SAXUM COMMUTATE] - exert already exerted characters', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['demona_scourge of the wyvern clan'],
                        inkwell: 7
                    },
                    player2: {
                        character: [
                            { card: 'doc_bold knight', exerted: true },
                            'ariel_adventurous collector'
                        ]
                    }
                });
            });

            it('should exert all opposing characters including already exerted ones', function () {
                const { context } = contextRef;

                expect(context.docBoldKnight.exerted).toBe(true);
                expect(context.arielAdventurousCollector.exerted).toBe(false);

                // Play Demona
                context.player1.clickCard(context.demonaScourgeOfTheWyvernClan);
                context.player1.clickPrompt('Play Demona');

                // Both should be exerted
                expect(context.demonaScourgeOfTheWyvernClan).toBeInZone('character');
                expect(context.docBoldKnight.exerted).toBe(true);
                expect(context.arielAdventurousCollector.exerted).toBe(true);
            });
        });
    });
});

