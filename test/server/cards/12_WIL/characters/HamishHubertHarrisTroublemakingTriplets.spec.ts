describe('Hamish Hubert Harris Troublemaking Triplets', function () {
    integration(function (contextRef) {
        // =====================================================================
        // [Evasive] keyword
        // =====================================================================
        describe('[Evasive] - Hamish Hubert & Harris has the Evasive keyword', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['hamish, hubert & harris_troublemaking triplets']
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should have the Evasive keyword', function () {
                const { context } = contextRef;

                expect(context.hamishHubertHarrisTroublemakingTriplets.hasSomeKeyword('evasive')).toBeTrue();
            });
        });

        // =====================================================================
        // [Evasive] - a non-Evasive character CANNOT challenge the Triplets
        // =====================================================================
        describe('[Evasive] - non-Evasive character cannot challenge the Triplets', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'hamish, hubert & harris_troublemaking triplets', exerted: true }]
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should not allow a non-Evasive character to challenge the Triplets', function () {
                const { context } = contextRef;

                context.player1.passAction();

                // Doc has no Evasive — Triplets (Evasive) are not valid challenge targets
                // so Challenge button should not be available for Doc
                context.player2.clickCard(context.docBoldKnight);
                expect(context.player2).not.toHaveEnabledPromptButton('Challenge');
            });
        });

        // =====================================================================
        // [Evasive] - an Evasive character CAN challenge the Triplets
        // =====================================================================
        describe('[Evasive] - an Evasive character can challenge the Triplets', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    // Use Gaetan (also Evasive) as the exerted target to avoid duplicate context variable issue
                    player1: {
                        character: [{ card: 'gaetan moliere_clever burrower', exerted: true }]
                    },
                    player2: {
                        character: ['hamish, hubert & harris_troublemaking triplets']
                    }
                });
            });

            it('should allow an Evasive character to challenge an exerted Evasive character', function () {
                const { context } = contextRef;

                context.player1.passAction();

                context.player2.clickCard(context.hamishHubertHarrisTroublemakingTriplets);
                context.player2.clickPrompt('Challenge');

                // Hamish has Evasive — can challenge Gaetan (Evasive, exerted)
                expect(context.player2).toBeAbleToSelectAllOf([context.gaetanMoliereCleverBurrower]);
                context.player2.clickCard(context.gaetanMoliereCleverBurrower);

                // Hamish (S:3) vs Gaetan (W:5) — Gaetan takes 3 damage (survives)
                // Gaetan (S:2) vs Hamish (W:3) — Hamish takes 2 damage (survives)
                expect(context.gaetanMoliereCleverBurrower.damage).toBe(3);
                expect(context.hamishHubertHarrisTroublemakingTriplets.damage).toBe(2);
            });
        });
    });
});
