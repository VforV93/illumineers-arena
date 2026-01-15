describe('HeiHei - Bumbling Rooster', function() {
    integration(function(contextRef) {
        describe('HeiHei [FATTEN YOU UP] when played ability', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['heihei_bumbling rooster'],
                        inkwell: 3,
                        deck: ['elsa_snow queen', 'stitch_carefree surfer']
                    },
                    player2: {
                        inkwell: 5  // Opponent has more inkwell cards
                    }
                });
            });

            it('should allow putting top card of deck into inkwell when opponent has more inkwell cards', function () {
                const { context } = contextRef;

                const heihei = context.heiheiBumblingRooster;
                const initialInkwellCount = context.player1.inkwell.length;
                const initialDeckCount = context.player1.deck.length;
                const topCard = context.player1.deck[0];

                context.player1.clickCard(heihei);
                context.player1.clickPrompt('Play HeiHei');

                // Should be prompted to trigger the optional ability
                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Trigger');

                // Top card should be in inkwell
                expect(topCard).toBeInZone('inkwell');
                expect(context.player1.inkwell.length).toBe(initialInkwellCount + 1);
                expect(context.player1.deck.length).toBe(initialDeckCount - 1);
                expect(topCard.exerted).toBe(true);
                expect(heihei).toBeInZone('character');
            });

            it('should allow passing on the optional ability', function () {
                const { context } = contextRef;

                const heihei = context.heiheiBumblingRooster;
                const initialInkwellCount = context.player1.inkwell.length;
                const initialDeckCount = context.player1.deck.length;

                context.player1.clickCard(heihei);
                context.player1.clickPrompt('Play HeiHei');

                // Pass on the optional ability
                context.player1.clickPrompt('Pass');

                // Inkwell and deck should remain unchanged
                expect(context.player1.inkwell.length).toBe(initialInkwellCount);
                expect(context.player1.deck.length).toBe(initialDeckCount);
                expect(heihei).toBeInZone('character');
            });
        });

        describe('HeiHei [FATTEN YOU UP] when opponent has same or fewer inkwell cards', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['heihei_bumbling rooster'],
                        inkwell: 3,
                        deck: ['elsa_snow queen', 'stitch_carefree surfer']
                    },
                    player2: {
                        inkwell: 2  // Opponent has fewer inkwell cards
                    }
                });
            });

            it('should not trigger ability when opponent has fewer inkwell cards', function () {
                const { context } = contextRef;

                const heihei = context.heiheiBumblingRooster;
                const initialInkwellCount = context.player1.inkwell.length;

                context.player1.clickCard(heihei);
                context.player1.clickPrompt('Play HeiHei');

                expect(context.player1).not.toHaveEnabledPromptButtons(['Trigger', 'Pass']);

                // Should not be prompted for ability (condition not met)
                expect(context.player1.inkwell.length).toBe(initialInkwellCount);
                expect(heihei).toBeInZone('character');
            });
        });

        describe('HeiHei [FATTEN YOU UP] when inkwell counts are equal', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['heihei_bumbling rooster'],
                        inkwell: 3,
                        deck: ['elsa_snow queen', 'stitch_carefree surfer']
                    },
                    player2: {
                        inkwell: 3  // Opponent has same inkwell cards
                    }
                });
            });

            it('should not trigger ability when inkwell counts are equal', function () {
                const { context } = contextRef;

                const heihei = context.heiheiBumblingRooster;
                const initialInkwellCount = context.player1.inkwell.length;

                context.player1.clickCard(heihei);
                context.player1.clickPrompt('Play HeiHei');

                expect(context.player1).not.toHaveEnabledPromptButtons(['Trigger', 'Pass']);

                // Should not be prompted for ability (condition not met)
                expect(context.player1.inkwell.length).toBe(initialInkwellCount);
                expect(heihei).toBeInZone('character');
            });
        });
    });
});
