describe('Omnidroid V.10', function () {
    integration(function (contextRef) {
        describe('[Electro-Armor] - gains Resist +2 when shifted (card under)', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        // omnidroid_v.9 in play to shift onto
                        character: ['omnidroid_v.9'],
                        hand: ['omnidroid_v.10'],
                        inkwell: 10
                    },
                    player2: {}
                });
            });

            it('should gain Resist +2 when played via Shift (has card underneath)', function () {
                const { context } = contextRef;

                // Shift onto V.9 for 4 ink
                context.player1.clickCard(context.omnidroidV10);
                context.player1.clickPrompt('[Shift] You may pay 4 {I} to play this on top of one of your characters named Omnidroid.');
                context.player1.clickCard(context.omnidroidV9);

                // V.10 shifted — card under exists → Electro-Armor active
                expect(context.omnidroidV10.hasCardUnder()).toBeTrue();
                expect(context.omnidroidV10.hasKeyword('resist')).toBeTrue();
            });
        });

        describe('[Electro-Armor] - no Resist when no card under', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['omnidroid_v.10'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should not have Resist when played normally (no card under)', function () {
                const { context } = contextRef;

                expect(context.omnidroidV10.hasCardUnder()).toBeFalse();
                expect(context.omnidroidV10.hasKeyword('resist')).toBeFalse();
            });
        });
    });
});
