describe('Merida Defiant Daughter', function () {
    integration(function (contextRef) {
        // =====================================================================
        // [Ward] keyword
        // =====================================================================
        describe('[Ward] - Merida has the Ward keyword', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['merida_defiant daughter'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should have the Ward keyword', function () {
                const { context } = contextRef;

                expect(context.meridaDefiantDaughter.hasSomeKeyword('ward')).toBeTrue();
            });
        });

        // =====================================================================
        // [Ward] - opponent CANNOT target Merida with effects
        // =====================================================================
        describe('[Ward] - opponent cannot choose Merida with a targeting effect', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['merida_defiant daughter', 'doc_bold knight']
                    },
                    player2: {
                        hand: ['fire the cannons!'],
                        inkwell: 5
                    }
                });
            });

            it('should not allow the opponent to select Merida with Fire the Cannons!', function () {
                const { context } = contextRef;

                // Player1 passes so player2 can act
                context.player1.passAction();

                // Player2 plays Fire the Cannons! (deal 2 damage to chosen character)
                context.player2.clickCard(context.fireTheCannons);
                context.player2.clickPrompt('Play Fire the Cannons!');

                // Merida has Ward — opponent cannot choose her as a target
                // Doc Bold Knight (no Ward) IS selectable
                expect(context.player2).toBeAbleToSelectNoneOf([context.meridaDefiantDaughter]);
                expect(context.player2).toBeAbleToSelectAllOf([context.docBoldKnight]);
            });
        });

        // =====================================================================
        // [Ward] - opponent CAN challenge Merida (Ward only blocks effect targeting)
        // =====================================================================
        describe('[Ward] - opponent CAN challenge Merida', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'merida_defiant daughter', exerted: true }]
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should allow the opponent to challenge Merida (Ward does not block challenges)', function () {
                const { context } = contextRef;

                context.player1.passAction();

                context.player2.clickCard(context.docBoldKnight);
                context.player2.clickPrompt('Challenge');

                // Merida (exerted) should be a valid challenge target
                expect(context.player2).toBeAbleToSelectAllOf([context.meridaDefiantDaughter]);
                context.player2.clickCard(context.meridaDefiantDaughter);

                // Merida: W:3 vs Doc S:1 — Merida takes 1 damage (survives)
                // Doc: W:3 vs Merida S:2 — Doc takes 2 damage (survives)
                expect(context.meridaDefiantDaughter.damage).toBe(1);
                expect(context.docBoldKnight.damage).toBe(2);
            });
        });
    });
});
