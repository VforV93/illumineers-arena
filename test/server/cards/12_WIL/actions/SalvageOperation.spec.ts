describe('Salvage Operation', function () {
    integration(function (contextRef) {
        // =====================================================================
        // Happy path — returns item from discard to hand
        // =====================================================================
        describe('returns an item from discard to hand', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['salvage operation'],
                        discard: ['lantern'],
                        inkwell: 5,
                    },
                    player2: {},
                });
            });

            it('should return the item from discard to hand', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.salvageOperation);
                context.player1.clickPrompt('Play Salvage Operation');

                expect(context.player1).toBeAbleToSelect(context.lantern);
                context.player1.clickCard(context.lantern);

                expect(context.lantern).toBeInZone('hand');
                // -1 for playing + 1 returned = net 0 change
                expect(context.player1.hand.length).toBe(initialHandSize - 1 + 1);
                expect(context.salvageOperation).toBeInZone('discard');
            });
        });

        // =====================================================================
        // Lore gain — character with 4+ willpower in play
        // =====================================================================
        describe('gains 1 lore when a character with 4+ willpower is in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['salvage operation'],
                        // gadget hackwrench has W:4
                        character: ['gadget hackwrench_finder of lost parts'],
                        discard: ['lantern'],
                        inkwell: 5,
                        lore: 0,
                    },
                    player2: {},
                });
            });

            it('should gain 1 lore after returning the item', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.salvageOperation);
                context.player1.clickPrompt('Play Salvage Operation');
                context.player1.clickCard(context.lantern);

                expect(context.lantern).toBeInZone('hand');
                expect(context.player1.lore).toBe(1);
            });
        });

        // =====================================================================
        // No lore gain — no character with 4+ willpower in play
        // =====================================================================
        describe('does not gain lore when no character with 4+ willpower is in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['salvage operation'],
                        // doc_bold knight has W:2
                        character: ['doc_bold knight'],
                        discard: ['lantern'],
                        inkwell: 5,
                        lore: 0,
                    },
                    player2: {},
                });
            });

            it('should not gain lore after returning the item', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.salvageOperation);
                context.player1.clickPrompt('Play Salvage Operation');
                context.player1.clickCard(context.lantern);

                expect(context.lantern).toBeInZone('hand');
                expect(context.player1.lore).toBe(0);
            });
        });

        // =====================================================================
        // Cannot be played — no items in discard
        // =====================================================================
        describe('cannot be played when no items are in discard', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['salvage operation'],
                        inkwell: 5,
                    },
                    player2: {},
                });
            });

            it('should not offer play option when no items are in discard', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.salvageOperation);
                expect(context.player1).not.toHaveEnabledPromptButton('Play Salvage Operation');
            });
        });
    });
});
