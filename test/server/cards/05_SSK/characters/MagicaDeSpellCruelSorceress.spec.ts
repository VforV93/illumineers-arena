describe('Magica De Spell - Cruel Sorceress', function() {
    integration(function(contextRef) {
        describe('[PLAYING WITH POWER] During opponents\' turns, prevent discard from hand', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['magica de spell_cruel sorceress'],
                        // hand must include at least one non-character card for Timon's cardCondition
                        hand: ['elsa_snow queen', 'fire the cannons!'],
                        deck: ['doc_bold knight', 'basil_practiced detective']
                    },
                    player2: {
                        hand: ['timon_snowball swiper']
                    }
                });
            });

            it('should prevent discarding during opponent\'s turn', function () {
                const { context } = contextRef;

                const player1HandBefore = context.player1.hand.length;

                // Pass to opponent's turn
                context.player1.passAction();

                // Opponent plays Timon which forces a discard of a non-character card
                context.player2.clickCard(context.timonSnowballSwiper);
                context.player2.clickPrompt('Play Timon');

                // Player1's hand should not have lost any cards
                expect(context.player1.hand.length).toBe(player1HandBefore);
            });
        });

        describe('[PLAYING WITH POWER] should NOT prevent discard during own turn', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['magica de spell_cruel sorceress'],
                        hand: ['mulan_disguised soldier', 'elsa_snow queen', 'ariel_adventurous collector'],
                        deck: ['doc_bold knight', 'basil_practiced detective']
                    },
                    player2: {}
                });
            });

            it('should allow discarding during own turn', function () {
                const { context } = contextRef;

                const player1HandBefore = context.player1.hand.length;

                // Play Mulan on own turn — she draws a card then forces a discard
                context.player1.clickCard(context.mulanDisguisedSoldier);
                context.player1.clickPrompt('Play Mulan');

                // Trigger the optional draw+discard
                context.player1.clickPrompt('Trigger');

                // Choose a card to discard
                context.player1.clickCard(context.elsaSnowQueen);

                // Elsa should be discarded (Magica does NOT protect during own turn)
                expect(context.elsaSnowQueen).toBeInZone('discard');

                // Hand: started with 3, played Mulan (-1), drew 1 (+1), discarded 1 (-1) = net -1
                expect(context.player1.hand.length).toBe(player1HandBefore - 1);
            });
        });
    });
});
