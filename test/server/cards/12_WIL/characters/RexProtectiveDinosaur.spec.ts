describe('Rex Protective Dinosaur', function () {
    integration(function (contextRef) {
        describe('[Run Away!] - gains 1 lore when banished during opponent\'s turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        // Rex W=1, Bodyguard so can enter exerted
                        character: [{ card: 'rex_protective dinosaur', exerted: true }],
                        lore: 0
                    },
                    player2: {
                        // doc: S=1, enough to banish Rex (W=1)
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should gain 1 lore when banished during opponent\'s turn', function () {
                const { context } = contextRef;

                expect(context.player1Object.lore).toBe(0);

                // Player1 passes; player2 challenges Rex
                context.player1.passAction();

                context.player2.clickCard(context.docBoldKnight);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.rexProtectiveDinosaur);

                // Rex (W=1) banished by Doc (S=1) — Run Away! triggers
                expect(context.rexProtectiveDinosaur).toBeInZone('discard');
                expect(context.player1Object.lore).toBe(1);
            });
        });

        describe('[Run Away!] - does NOT trigger during own turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['rex_protective dinosaur'],
                        inkwell: 10,
                        lore: 0
                    },
                    player2: {
                        character: [{ card: 'doc_bold knight', exerted: true }]
                    }
                });
            });

            it('should not gain lore when banished during own turn', function () {
                const { context } = contextRef;

                // Player1's turn — challenge Doc with Rex
                context.player1.clickCard(context.rexProtectiveDinosaur);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.docBoldKnight);

                // Rex (S=3, W=1) vs Doc (S=1, W=3): Rex takes 1 damage (banished), Doc takes 3 damage (banished)
                expect(context.rexProtectiveDinosaur).toBeInZone('discard');
                // No lore gain — banished during own turn
                expect(context.player1Object.lore).toBe(0);
            });
        });
    });
});
