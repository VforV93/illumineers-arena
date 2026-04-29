describe('Sail the Azurite Sea', function () {
    integration(function (contextRef) {
        describe('Draw a card and you may put an additional card from your hand into your inkwell', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['sail the azurite sea', 'elsa_snow queen', 'yzma_scary beyond all reason'],
                        deck: ['doc_bold knight', 'pete_born to cheat'],
                        inkwell: 2
                    },
                    player2: {}
                });
            });

            it('should draw a card', function () {
                const { context } = contextRef;

                const handSizeBefore = context.player1.hand.length;

                context.player1.clickCard(context.sailTheAzuriteSea);
                context.player1.clickPrompt('Play Sail the Azurite Sea');

                // Drew a card: -1 played +1 drawn = same hand size
                expect(context.player1.hand.length).toBe(handSizeBefore);
            });

            it('should allow putting two cards into inkwell in the same turn', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.sailTheAzuriteSea);
                context.player1.clickPrompt('Play Sail the Azurite Sea');

                // First ink (normal) — elsa is ink_convertible
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Ink');

                expect(context.elsaSnowQueen).toBeInZone('inkwell');

                // Second ink (bonus from Sail the Azurite Sea) — yzma is also ink_convertible
                context.player1.clickCard(context.yzmaScaryBeyondAllReason);
                context.player1.clickPrompt('Ink');

                expect(context.yzmaScaryBeyondAllReason).toBeInZone('inkwell');
            });
        });
    });
});
