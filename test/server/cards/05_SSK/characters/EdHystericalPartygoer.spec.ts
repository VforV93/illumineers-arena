describe('Ed Hysterical Partygoer', function () {
    integration(function (contextRef) {
        describe('[ROWDY GUEST] Damaged characters can\'t challenge this character.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'basil_practiced detective',
                            { card: 'ratigan_raging rat', damage: 1 }
                        ]
                    },
                    player2: {
                        character: [
                            { card: 'ed_hysterical partygoer', exerted: true },
                            { card: 'elsa_snow queen', exerted: true }
                        ]
                    }
                });
            });

            it('should prevent a damaged character from challenging this character', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.ratiganRagingRat);
                context.player1.clickPrompt('Challenge');

                // Ratigan has damage → cannot challenge Ed
                expect(context.player1).not.toBeAbleToSelect(context.edHystericalPartygoer);
            });

            it('should allow an undamaged character to challenge this character', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.basilPracticedDetective);
                context.player1.clickPrompt('Challenge');

                // Basil has no damage → can challenge Ed
                expect(context.player1).toBeAbleToSelect(context.edHystericalPartygoer);
            });
        });
    });
});
