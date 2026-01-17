describe('Maleficent\'s Staff', function() {
    integration(function(contextRef) {
        describe('[BACK, FOOLS!] triggers on opponent cards returning to hand from play', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['maleficent\'s staff'],
                        hand: ['basil_undercover detective'],
                        inkwell: 10
                    },
                    player2: {
                        character: ['stitch_carefree surfer']
                    }
                });
            });

            it('gains 1 lore when an opposing character is returned to hand from play', function () {
                const { context } = contextRef;

                const initialLore = context.player1.lore;

                context.player1.clickCard(context.basilUndercoverDetective);
                context.player1.clickPrompt('Play Basil');
                context.player1.clickCard(context.stitchCarefreeSurfer);

                expect(context.stitchCarefreeSurfer).toBeInZone('hand');
                expect(context.player2.hand.length).toBe(1);
                expect(context.player1.lore).toBe(initialLore + 1);
            });
        });

        describe('[BACK, FOOLS!] triggers on items returning to opponent hand from play', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['maleficent\'s staff'],
                        character: ['maleficent_vexed partygoer'],
                        hand: ['ariel_adventurous collector'],
                        inkwell: 10
                    },
                    player2: {
                        character: ['basil_practiced detective'],
                        item: ['emerald chromicon']
                    }
                });
            });

            it('gains 1 lore when an opposing item is returned to hand from play', function () {
                const { context } = contextRef;

                const initialLore = context.player1.lore;

                context.player1.clickCard(context.maleficentVexedPartygoer);
                context.player1.clickPrompt('Quest');
                context.player1.clickPrompt('Trigger');
                context.player1.clickCard(context.arielAdventurousCollector);
                expect(context.player1).toBeAbleToSelect(context.emeraldChromicon);
                context.player1.clickCard(context.emeraldChromicon);

                expect(context.emeraldChromicon).toBeInZone('hand');
                // 2 lore from questing with Maleficent + 1 lore from Maleficent's Staff trigger
                expect(context.player1.lore).toBe(initialLore + 3);
            });
        });

        describe('[BACK, FOOLS!] does not trigger on own cards or non-play returns', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['maleficent\'s staff'],
                        character: ['elsa_snow queen'],
                        hand: ['basil_undercover detective', 'ink geyser'],
                        inkwell: 10
                    },
                    player2: {
                        inkwell: 5
                    }
                });
            });

            it('does not trigger when returning your own character from play', function () {
                const { context } = contextRef;

                const initialLore = context.player1.lore;

                context.player1.clickCard(context.basilUndercoverDetective);
                context.player1.clickPrompt('Play Basil');
                context.player1.clickCard(context.basilUndercoverDetective);

                expect(context.basilUndercoverDetective).toBeInZone('hand');
                expect(context.player1.lore).toBe(initialLore);
            });

            it('does not trigger when cards return from inkwell to hand', function () {
                const { context } = contextRef;

                const initialLore = context.player1.lore;

                context.player1.clickCard(context.inkGeyser);
                context.player1.clickPrompt('Play Ink Geyser');

                expect(context.player1.lore).toBe(initialLore);
            });
        });
    });
});
