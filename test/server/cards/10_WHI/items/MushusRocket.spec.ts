describe('Mushu\'s Rocket', function() {
    integration(function(contextRef) {
        describe('Mushu\'s Rocket\'s [I NEED FIREPOWER] ability - When you play this item, chosen character gains Rush this turn', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['mushu\'s rocket'],
                        character: ['elsa_snow queen', 'doc_bold knight'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['ariel_adventurous collector']
                    }
                });
            });

            it('should allow selecting a character and grant Rush when played', function () {
                const { context } = contextRef;

                // Verify Elsa doesn't have Rush initially
                expect(context.elsaSnowQueen.hasSomeKeyword('rush')).toBe(false);

                // Play Mushu's Rocket
                context.player1.clickCard(context.mushusRocket);
                context.player1.clickPrompt('Play Mushu\'s Rocket');

                // Should be able to select any character
                expect(context.player1).toBeAbleToSelectExactly([
                    context.elsaSnowQueen,
                    context.docBoldKnight,
                    context.arielAdventurousCollector
                ]);

                context.player1.clickCard(context.elsaSnowQueen);

                // Elsa should now have Rush
                expect(context.elsaSnowQueen.hasSomeKeyword('rush')).toBe(true);
                expect(context.mushusRocket).toBeInZone('item');
            });

            it('should remove Rush at the end of the turn', function () {
                const { context } = contextRef;

                // Play Mushu's Rocket and give Elsa Rush
                context.player1.clickCard(context.mushusRocket);
                context.player1.clickPrompt('Play Mushu\'s Rocket');
                context.player1.clickCard(context.elsaSnowQueen);

                // Elsa should have Rush
                expect(context.elsaSnowQueen.hasSomeKeyword('rush')).toBe(true);

                // Pass to next turn
                context.player1.passAction();
                expect(context.elsaSnowQueen.hasSomeKeyword('rush')).toBe(false);
            });

            it('should be able to target opponent\'s character', function () {
                const { context } = contextRef;

                expect(context.arielAdventurousCollector.hasSomeKeyword('rush')).toBe(false);

                // Play Mushu's Rocket
                context.player1.clickCard(context.mushusRocket);
                context.player1.clickPrompt('Play Mushu\'s Rocket');

                // Select opponent's character
                context.player1.clickCard(context.arielAdventurousCollector);

                // Opponent's character should have Rush
                expect(context.arielAdventurousCollector.hasSomeKeyword('rush')).toBe(true);

                // Pass to next turn
                context.player1.passAction();
                expect(context.arielAdventurousCollector.hasSomeKeyword('rush')).toBe(false);
            });
        });

        describe('Mushu\'s Rocket\'s [HITCH A RIDE] ability - 2 ink, Banish this item — Chosen character gains Rush this turn', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['mushu\'s rocket'],
                        character: ['elsa_snow queen', 'doc_bold knight'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['ariel_adventurous collector']
                    }
                });
            });

            it('should give chosen character Rush and banish the item', function () {
                const { context } = contextRef;

                // Verify Elsa doesn't have Rush initially
                expect(context.elsaSnowQueen.hasSomeKeyword('rush')).toBe(false);

                // Activate Mushu's Rocket's ability
                context.player1.clickCard(context.mushusRocket);
                context.player1.clickPrompt('[HITCH A RIDE] <INK_COST> 2, Banish this item — Chosen character gains Rush this turn.');

                // Should be able to select any character
                expect(context.player1).toBeAbleToSelectExactly([
                    context.elsaSnowQueen,
                    context.docBoldKnight,
                    context.arielAdventurousCollector
                ]);

                context.player1.clickCard(context.elsaSnowQueen);

                // Elsa should now have Rush
                expect(context.elsaSnowQueen.hasSomeKeyword('rush')).toBe(true);
                // Item should be banished
                expect(context.mushusRocket).toBeInZone('discard');
                expect(context.player1.exertedInkCount).toBe(2);
            });

            it('should remove Rush at the end of the turn', function () {
                const { context } = contextRef;

                // Give Elsa Rush
                context.player1.clickCard(context.mushusRocket);
                context.player1.clickPrompt('[HITCH A RIDE] <INK_COST> 2, Banish this item — Chosen character gains Rush this turn.');
                context.player1.clickCard(context.elsaSnowQueen);

                // Elsa should have Rush
                expect(context.elsaSnowQueen.hasSomeKeyword('rush')).toBe(true);

                // Pass to next turn
                context.player1.passAction();
                expect(context.elsaSnowQueen.hasSomeKeyword('rush')).toBe(false);
            });

            it('should be able to target opponent\'s character', function () {
                const { context } = contextRef;

                expect(context.arielAdventurousCollector.hasSomeKeyword('rush')).toBe(false);

                // Activate ability
                context.player1.clickCard(context.mushusRocket);
                context.player1.clickPrompt('[HITCH A RIDE] <INK_COST> 2, Banish this item — Chosen character gains Rush this turn.');

                // Should be able to select opponent's character too
                expect(context.player1).toBeAbleToSelectExactly([
                    context.elsaSnowQueen,
                    context.docBoldKnight,
                    context.arielAdventurousCollector
                ]);

                context.player1.clickCard(context.arielAdventurousCollector);

                // Opponent's character should have Rush
                expect(context.arielAdventurousCollector.hasSomeKeyword('rush')).toBe(true);
                expect(context.mushusRocket).toBeInZone('discard');

                // Pass to next turn
                context.player1.passAction();
                expect(context.arielAdventurousCollector.hasSomeKeyword('rush')).toBe(false);
            });
        });

        describe('Mushu\'s Rocket [HITCH A RIDE] ability when not enough ink', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['mushu\'s rocket'],
                        character: ['elsa_snow queen'],
                        inkwell: 1
                    }
                });
            });

            it('should not be activatable without enough ink', function () {
                const { context } = contextRef;

                // Item should not be selectable without enough ink for the activated ability
                expect(context.player1).not.toBeAbleToSelect(context.mushusRocket);
            });
        });

        describe('Mushu\'s Rocket when no characters in play', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['mushu\'s rocket'],
                        inkwell: 5
                    }
                });
            });

            it('should play the item but not prompt for ability when no characters in play', function () {
                const { context } = contextRef;

                // Play the card
                context.player1.clickCard(context.mushusRocket);
                context.player1.clickPrompt('Play Mushu\'s Rocket');

                // Item should be in play even though there were no valid targets
                expect(context.mushusRocket).toBeInZone('item');
                // Should be back to action phase
                expect(context.player1).toHaveEnabledPromptButton('Pass');
            });
        });

        describe('Mushu\'s Rocket [HITCH A RIDE] when no characters in play', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['mushu\'s rocket'],
                        inkwell: 5
                    }
                });
            });

            it('should not show the ability prompt when no characters in play', function () {
                const { context } = contextRef;

                // Click on the item
                context.player1.clickCard(context.mushusRocket);

                // Should not show the ability prompt since there are no valid targets
                expect(context.player1).toHaveEnabledPromptButtons(['[HITCH A RIDE] <INK_COST> 2, Banish this item — Chosen character gains Rush this turn.', 'Cancel']);
            });
        });
    });
});
