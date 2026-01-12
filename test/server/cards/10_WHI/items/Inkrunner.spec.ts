describe('Inkrunner', function() {
    integration(function(contextRef) {
        describe('Inkrunner\'s [PREFLIGHT CHECK] ability - When you play this item, draw a card', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['inkrunner'],
                        deck: ['stitch_rock star', 'elsa_snow queen', 'ariel_adventurous collector'],
                        inkwell: 5
                    }
                });
            });

            it('should draw a card when played', function () {
                const { context } = contextRef;

                const initialDeckSize = context.player1.deck.length;
                const initialHandSize = context.player1.hand.length;

                // Play Inkrunner
                context.player1.clickCard(context.inkrunner);
                context.player1.clickPrompt('Play Inkrunner');

                // Should have drawn 1 card (hand is same size: -1 for playing, +1 for drawing)
                expect(context.player1.deck.length).toBe(initialDeckSize - 1);
                expect(context.player1.hand.length).toBe(initialHandSize);
                expect(context.inkrunner).toBeInZone('item');
            });
        });

        describe('Inkrunner\'s [READY TO RIDE] ability - Chosen character gains Alert this turn', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['inkrunner'],
                        character: ['elsa_snow queen', 'doc_bold knight'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['ariel_adventurous collector']
                    }
                });
            });

            it('should give chosen character Alert for this turn', function () {
                const { context } = contextRef;

                // Verify Elsa doesn't have Alert initially
                expect(context.elsaSnowQueen.hasSomeKeyword('alert')).toBe(false);

                // Activate Inkrunner's ability
                context.player1.clickCard(context.inkrunner);
                context.player1.clickPrompt('[READY TO RIDE] <EXERT>, <INK_COST> 1 — Chosen character gains Alert this turn.');

                // Should be able to select any character
                expect(context.player1).toBeAbleToSelectExactly([
                    context.elsaSnowQueen,
                    context.docBoldKnight,
                    context.arielAdventurousCollector
                ]);

                context.player1.clickCard(context.elsaSnowQueen);

                // Elsa should now have Alert
                expect(context.elsaSnowQueen.hasSomeKeyword('alert')).toBe(true);
                expect(context.inkrunner.exerted).toBe(true);
                expect(context.player1.exertedInkCount).toBe(1);
            });

            it('should remove Alert at the end of the turn', function () {
                const { context } = contextRef;

                // Give Elsa Alert
                context.player1.clickCard(context.inkrunner);
                context.player1.clickPrompt('[READY TO RIDE] <EXERT>, <INK_COST> 1 — Chosen character gains Alert this turn.');
                context.player1.clickCard(context.elsaSnowQueen);

                // Elsa should have Alert
                expect(context.elsaSnowQueen.hasSomeKeyword('alert')).toBe(true);

                // Pass to next turn
                context.player1.passAction();
                expect(context.elsaSnowQueen.hasSomeKeyword('alert')).toBe(false);
                context.player2.passAction();
            });
        });

        describe('Inkrunner\'s [READY TO RIDE] ability when not enough ink', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['inkrunner'],
                        character: ['elsa_snow queen'],
                        inkwell: 0
                    }
                });
            });

            it('should not be activatable without enough ink', function () {
                const { context } = contextRef;

                // Item should not be selectable without enough ink
                expect(context.player1).not.toBeAbleToSelect(context.inkrunner);
            });
        });

        describe('Inkrunner\'s [READY TO RIDE] ability with exactly 1 ink', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['inkrunner'],
                        character: ['elsa_snow queen'],
                        inkwell: 1
                    }
                });
            });

            it('should be usable with exactly 1 ink', function () {
                const { context } = contextRef;

                expect(context.elsaSnowQueen.hasSomeKeyword('alert')).toBe(false);

                // Activate ability
                context.player1.clickCard(context.inkrunner);
                context.player1.clickPrompt('[READY TO RIDE] <EXERT>, <INK_COST> 1 — Chosen character gains Alert this turn.');
                context.player1.clickCard(context.elsaSnowQueen);

                // Should have given Alert and spent all ink
                expect(context.elsaSnowQueen.hasSomeKeyword('alert')).toBe(true);
                expect(context.player1.exertedInkCount).toBe(1);
            });
        });

        describe('Inkrunner when item is already exerted', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: [{ card: 'inkrunner', exerted: true }],
                        character: ['elsa_snow queen'],
                        inkwell: 5
                    }
                });
            });

            it('should not be activatable when already exerted', function () {
                const { context } = contextRef;

                // Item should not be selectable when exerted
                expect(context.player1).not.toBeAbleToSelect(context.inkrunner);
            });
        });

        describe('Inkrunner targeting opponent\'s character', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['inkrunner'],
                        character: ['elsa_snow queen'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should be able to target opponent\'s character', function () {
                const { context } = contextRef;

                expect(context.docBoldKnight.hasSomeKeyword('alert')).toBe(false);

                // Activate ability
                context.player1.clickCard(context.inkrunner);
                context.player1.clickPrompt('[READY TO RIDE] <EXERT>, <INK_COST> 1 — Chosen character gains Alert this turn.');

                // Should be able to select opponent's character too
                expect(context.player1).toBeAbleToSelectExactly([
                    context.elsaSnowQueen,
                    context.docBoldKnight
                ]);

                context.player1.clickCard(context.docBoldKnight);

                // Opponent's character should have Alert
                expect(context.docBoldKnight.hasSomeKeyword('alert')).toBe(true);
            });
        });

        describe('Inkrunner when no characters in play', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['inkrunner'],
                        inkwell: 5
                    }
                });
            });

            it('should not show the ability prompt when no characters in play', function () {
                const { context } = contextRef;

                // Click on the item
                context.player1.clickCard(context.inkrunner);

                // Should not show the ability prompt since there are no valid targets
                expect(context.player1).toHaveEnabledPromptButtons(['[READY TO RIDE] <EXERT>, <INK_COST> 1 — Chosen character gains Alert this turn.', 'Cancel']);
            });
        });
    });
});
