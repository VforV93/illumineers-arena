describe('Kronk - Laid Back', function() {
    integration(function(contextRef) {
        describe('[I\'M LOVIN\' THIS] If an effect would cause you to discard, you don\'t discard', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['kronk_laid back'],
                        // hand must include at least one non-character card for Timon's cardCondition
                        hand: ['elsa_snow queen', 'fire the cannons!'],
                        deck: ['doc_bold knight', 'basil_practiced detective']
                    },
                    player2: {
                        hand: ['timon_snowball swiper']
                    }
                });
            });

            it('should prevent discarding from hand caused by opponent effects', function () {
                const { context } = contextRef;

                const player1HandBefore = context.player1.hand.length;

                // Pass to opponent's turn
                context.player1.passAction();

                // Opponent plays Timon which forces a discard of a non-character card
                context.player2.clickCard(context.timonSnowballSwiper);
                context.player2.clickPrompt('Play Timon');

                // Kronk's replacement effect should have intercepted the outer event —
                // no card-selection prompt should appear and hand should be unchanged
                expect(context.player1.hand.length).toBe(player1HandBefore);
            });
        });

        describe('[I\'M LOVIN\' THIS] should also prevent discard during own turn', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['kronk_laid back'],
                        // Same draw-then-discard setup as MagicaDeSpellCruelSorceress "own turn" test;
                        // Kronk blocks the discard here, Magica does not.
                        hand: ['mulan_disguised soldier', 'elsa_snow queen', 'ariel_adventurous collector'],
                        deck: ['doc_bold knight', 'basil_practiced detective']
                    },
                    player2: {}
                });
            });

            it('should prevent discarding during own turn (unlike Magica)', function () {
                const { context } = contextRef;

                const player1HandBefore = context.player1.hand.length;

                // Play Mulan on own turn — she draws a card, then an effect would discard;
                // Kronk's replacement prevents the discard (no discard prompt, hand unchanged net).
                context.player1.clickCard(context.mulanDisguisedSoldier);
                context.player1.clickPrompt('Play Mulan');
                context.player1.clickPrompt('Trigger');

                expect(context.elsaSnowQueen).toBeInZone('hand');
                expect(context.player1.hand.length).toBe(player1HandBefore);
            });
        });
    });
});
