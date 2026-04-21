describe('Edna Mode Fashion Designer', function () {
    integration(function (contextRef) {
        // =====================================================================
        // [No Capes!] — return chosen item (cost ≤2) to its player's hand; that player draws
        // =====================================================================
        describe('[No Capes!] - returns opponent\'s item (cost ≤2) to their hand and they draw a card', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['edna mode_fashion designer'],
                        inkwell: 3
                    },
                    player2: {
                        item: ['lantern'],
                        deck: ['basil_practiced detective']
                    }
                });
            });

            it('should return the item to its owner\'s hand and that player draws a card', function () {
                const { context } = contextRef;

                const player2HandSizeBefore = context.player2.hand.length;

                context.player1.clickCard(context.ednaModeFashionDesigner);
                context.player1.clickPrompt('Play Edna Mode');

                // [No Capes!] triggers — select opponent's lantern (cost 2)
                expect(context.player1).toBeAbleToSelect(context.lantern);
                context.player1.clickCard(context.lantern);

                // Lantern returned to player2's hand
                expect(context.lantern).toBeInZone('hand');

                // Player2 draws a card (ifYouDo)
                expect(context.player2.hand.length).toBe(player2HandSizeBefore + 2); // +1 lantern back, +1 drawn
            });
        });

        describe('[No Capes!] - can choose no cards (skip the effect)', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['edna mode_fashion designer'],
                        inkwell: 3
                    },
                    player2: {
                        item: ['lantern'],
                        deck: ['basil_practiced detective']
                    }
                });
            });

            it('should allow choosing no cards and skip the draw', function () {
                const { context } = contextRef;

                const player2HandSizeBefore = context.player2.hand.length;

                context.player1.clickCard(context.ednaModeFashionDesigner);
                context.player1.clickPrompt('Play Edna Mode');

                // Choose nothing — skip the effect
                context.player1.clickPrompt('Choose nothing');

                // Lantern stays in play
                expect(context.lantern).toBeInZone('item');

                // Player2 did not draw
                expect(context.player2.hand.length).toBe(player2HandSizeBefore);
            });
        });

        // =====================================================================
        // [Making Supers Fabulous] — Super characters get +1 lore this turn when questing
        // =====================================================================
        describe('[Making Supers Fabulous] - Super characters get +1 lore this turn when Edna quests', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['edna mode_fashion designer', 'mr. incredible_super strong'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should give Super characters +1 lore this turn when Edna quests', function () {
                const { context } = contextRef;

                const mrIncredibleLoreBefore = context.mrIncredibleSuperStrong.getQuestValue();

                context.player1.clickCard(context.ednaModeFashionDesigner);
                context.player1.clickPrompt('Quest');

                // Mr. Incredible (Super) should gain +1 lore this turn
                expect(context.mrIncredibleSuperStrong.getQuestValue()).toBe(mrIncredibleLoreBefore + 1);
            });
        });

        describe('[Making Supers Fabulous] - non-Super characters do not gain +1 lore', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['edna mode_fashion designer', 'elsa_snow queen'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should not affect non-Super characters when Edna quests', function () {
                const { context } = contextRef;

                const elsaLoreBefore = context.elsaSnowQueen.getQuestValue();

                context.player1.clickCard(context.ednaModeFashionDesigner);
                context.player1.clickPrompt('Quest');

                // Elsa is not Super — her lore value is unchanged
                expect(context.elsaSnowQueen.getQuestValue()).toBe(elsaLoreBefore);
            });
        });
    });
});
