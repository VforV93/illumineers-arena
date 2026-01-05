describe('Simba King In The Making', function() {
    integration(function(contextRef) {
        describe('Simba\'s [TIMELY ALLIANCE] ability - when top card of deck is a character', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['simba_king in the making'],
                        deck: ['be prepared', 'elsa_snow queen', 'basil_practiced detective', 'doc_bold knight'],
                        inkwell: 5
                    },
                    player2: {
                        character: []
                    }
                });
            });

            it('should allow playing the revealed character card for free and exerted', function () {
                const { context } = contextRef;

                // Verify Simba is in play
                expect(context.simbaKingInTheMaking).toBeInZone('character');

                // Initial deck count
                const initialDeckCount = context.player1.deck.length;

                // Use Boost ability to trigger TIMELY ALLIANCE
                // 'be prepared' goes under Simba, then ability checks 'elsa_snow queen'
                context.player1.clickCard(context.simbaKingInTheMaking);
                context.player1.clickPrompt('[Boost] 3<INK_COST>');

                // Should prompt to play Elsa for free
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Trigger',
                    'Pass'
                ]);
                context.player1.clickPrompt('Trigger');

                // Elsa should be in play and exerted
                expect(context.elsaSnowQueen).toBeInZone('character');
                expect(context.elsaSnowQueen.exerted).toBeTrue();

                // Deck should have 2 cards left (be prepared is under, elsa is played, 2 remain)
                expect(context.player1.deck.length).toBe(initialDeckCount - 2);
            });

            it('should allow declining to play the revealed character card', function () {
                const { context } = contextRef;

                // Use Boost ability to trigger TIMELY ALLIANCE
                context.player1.clickCard(context.simbaKingInTheMaking);
                context.player1.clickPrompt('[Boost] 3<INK_COST>');

                // Decline to play Elsa
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Trigger',
                    'Pass'
                ]);
                context.player1.clickPrompt('Pass');

                // When declining character, it gets revealed but stays on top
                expect(context.elsaSnowQueen).toBeInZone('deck');
                expect(context.player1.deck[0]).toBe(context.elsaSnowQueen);
            });
        });

        describe('Simba\'s [TIMELY ALLIANCE] ability - when revealed card is not a character', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['simba_king in the making'],
                        deck: ['be prepared', 'fire the cannons!', 'elsa_snow queen', 'basil_practiced detective'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should reveal the action card and put it on the bottom of deck', function () {
                const { context } = contextRef;

                const initialDeckCount = context.player1.deck.length;

                // Use Boost ability to trigger TIMELY ALLIANCE
                // 'be prepared' goes under Simba, then ability checks 'fire the cannons!'
                context.player1.clickCard(context.simbaKingInTheMaking);
                context.player1.clickPrompt('[Boost] 3<INK_COST>');

                // Player1 should see reveal prompt
                expect(context.player1).toHaveEnabledPromptButtons(['Done']);
                context.player1.clickPrompt('Done');

                // Player2 should see reveal prompt
                expect(context.player2).toHaveEnabledPromptButtons(['Done']);
                context.player2.clickPrompt('Done');

                // Fire the Cannons should be revealed and moved to bottom (still in deck)
                expect(context.fireTheCannons).toBeInZone('deck');


                // Deck should have one less card (one went under)
                expect(context.player1.deck.length).toBe(initialDeckCount - 1);
            });
        });

        describe('Simba\'s [TIMELY ALLIANCE] ability - with expensive character as revealed card', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['simba_king in the making'],
                        deck: ['be prepared', 'chernabog_evildoer', 'basil_practiced detective'],
                        inkwell: 5
                    },
                    player2: {
                        character: []
                    }
                });
            });

            it('should allow playing an expensive character card for free', function () {
                const { context } = contextRef;

                // Use Boost ability to trigger TIMELY ALLIANCE
                // 'be prepared' goes under, ability checks 'chernabog_evildoer'
                context.player1.clickCard(context.simbaKingInTheMaking);
                context.player1.clickPrompt('[Boost] 3<INK_COST>');

                // Should prompt to play Chernabog (cost 8) for free
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Trigger',
                    'Pass'
                ]);
                context.player1.clickPrompt('Trigger');

                // Chernabog should be in play and exerted, even though player only has 2 ink remaining (5 - 3)
                expect(context.chernabogEvildoer).toBeInZone('character');
                expect(context.chernabogEvildoer.exerted).toBeTrue();
            });
        });

        describe('Simba\'s [TIMELY ALLIANCE] ability - with character that has When Played ability', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['simba_king in the making', 'ariel_spectacular singer'],
                        deck: ['be prepared', 'stitch_carefree surfer', 'basil_practiced detective', 'doc_bold knight', 'pete_games referee'],
                        inkwell: 10
                    },
                    player2: {
                        character: []
                    }
                });
            });

            it('should trigger the When Played ability of the played character', function () {
                const { context } = contextRef;

                const initialHandCount = context.player1.hand.length;

                // Use Boost ability to trigger TIMELY ALLIANCE
                // 'be prepared' goes under, ability checks 'stitch_carefree surfer'
                context.player1.clickCard(context.simbaKingInTheMaking);
                context.player1.clickPrompt('[Boost] 3<INK_COST>');

                // Should prompt to play Stitch Carefree Surfer
                context.player1.clickPrompt('Trigger');

                // Stitch Carefree Surfer should be in play and exerted
                expect(context.stitchCarefreeSurfer).toBeInZone('character');
                expect(context.stitchCarefreeSurfer.exerted).toBeTrue();

                // Stitch's OHANA ability should trigger (2 other characters in play: Simba and Ariel)
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Trigger',
                    'Pass'
                ]);
                context.player1.clickPrompt('Trigger');

                // Should have drawn 2 cards
                expect(context.player1.hand.length).toBe(initialHandCount + 2);
            });
        });
    });
});

