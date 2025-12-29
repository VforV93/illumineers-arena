describe('Enigmatic Inkcaster', function() {
    integration(function(contextRef) {
        describe('Enigmatic Inkcaster\'s ability [ITS OWN REWARD]', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['enigmatic inkcaster'],
                        hand: ['stitch_rock star', 'elsa_snow queen'],
                        inkwell: 10
                    }
                });
            });

            it('should be able to exhaust itself', function () {
                const { context } = contextRef;

                expect(context.enigmaticInkcaster).toBeInZone('item');
                expect(context.enigmaticInkcaster.exerted).toBe(false);

                // Click on the item to activate its ability
                context.player1.clickCard(context.enigmaticInkcaster);

                // Should have the ability prompt
                expect(context.player1).toHaveEnabledPromptButtons([
                    '[ITS OWN REWARD] — If you\'ve played 2 or more cards this turn, gain 1 lore.',
                    'Cancel'
                ]);
            });
        });

        describe('Enigmatic Inkcaster\'s ability when no cards have been played', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['enigmatic inkcaster'],
                        hand: ['stitch_rock star'],
                        inkwell: 10
                    }
                });
            });

            it('should not gain lore when no cards have been played this turn', function () {
                const { context } = contextRef;

                const initialLore = context.player1.lore;

                // Activate ability without playing any cards first
                context.player1.clickCard(context.enigmaticInkcaster);
                context.player1.clickPrompt('[ITS OWN REWARD] — If you\'ve played 2 or more cards this turn, gain 1 lore.');

                // Should prompt that ability will have no effect
                expect(context.player1.currentPrompt().menuTitle).toContain('The ability "[ITS OWN REWARD] — If you\'ve played 2 or more cards this turn, gain 1 lore." will have no effect. Are you sure you want to use it?');
                context.player1.clickPrompt('Use it anyway');

                // Should be exerted but no lore gained
                expect(context.enigmaticInkcaster.exerted).toBe(true);
                expect(context.player1.lore).toBe(initialLore);
            });
        });

        describe('Enigmatic Inkcaster\'s ability when only 1 card has been played', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['enigmatic inkcaster'],
                        hand: ['stitch_rock star', 'elsa_snow queen'],
                        inkwell: 10
                    }
                });
            });

            it('should not gain lore when only 1 card has been played this turn', function () {
                const { context } = contextRef;

                const initialLore = context.player1.lore;

                // Play one card
                context.player1.clickCard(context.stitchRockStar);
                context.player1.clickPrompt('Play Stitch');
                expect(context.stitchRockStar).toBeInZone('character');

                // Activate ability
                context.player1.clickCard(context.enigmaticInkcaster);
                context.player1.clickPrompt('[ITS OWN REWARD] — If you\'ve played 2 or more cards this turn, gain 1 lore.');

                // Should prompt that ability will have no effect
                expect(context.player1.currentPrompt().menuTitle).toContain('The ability "[ITS OWN REWARD] — If you\'ve played 2 or more cards this turn, gain 1 lore." will have no effect. Are you sure you want to use it?');
                context.player1.clickPrompt('Use it anyway');

                // Should not gain lore (need 2 or more cards)
                expect(context.enigmaticInkcaster.exerted).toBe(true);
                expect(context.player1.lore).toBe(initialLore);
            });
        });

        describe('Enigmatic Inkcaster\'s ability when 2 cards have been played', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['enigmatic inkcaster'],
                        hand: ['stitch_rock star', 'elsa_snow queen', 'ariel_adventurous collector'],
                        inkwell: 10
                    }
                });
            });

            it('should gain lore when 2 cards have been played this turn', function () {
                const { context } = contextRef;

                const initialLore = context.player1.lore;

                // Play two cards
                context.player1.clickCard(context.stitchRockStar);
                context.player1.clickPrompt('Play Stitch');
                expect(context.stitchRockStar).toBeInZone('character');

                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Play Elsa');
                expect(context.elsaSnowQueen).toBeInZone('character');

                // Activate ability
                context.player1.clickCard(context.enigmaticInkcaster);
                context.player1.clickPrompt('[ITS OWN REWARD] — If you\'ve played 2 or more cards this turn, gain 1 lore.');

                // Should gain 1 lore
                expect(context.enigmaticInkcaster.exerted).toBe(true);
                expect(context.player1.lore).toBe(initialLore + 1);
            });
        });

        describe('Enigmatic Inkcaster\'s ability when 3 or more cards have been played', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['enigmatic inkcaster'],
                        hand: ['stitch_rock star', 'elsa_snow queen', 'ariel_adventurous collector', 'doc_bold knight'],
                        inkwell: 20
                    }
                });
            });

            it('should gain lore when 3 cards have been played this turn', function () {
                const { context } = contextRef;

                const initialLore = context.player1.lore;

                // Play three cards
                context.player1.clickCard(context.stitchRockStar);
                context.player1.clickPrompt('Play Stitch');
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Play Elsa');
                context.player1.clickCard(context.arielAdventurousCollector);
                context.player1.clickPrompt('Play Ariel');

                // Activate ability
                context.player1.clickCard(context.enigmaticInkcaster);
                context.player1.clickPrompt('[ITS OWN REWARD] — If you\'ve played 2 or more cards this turn, gain 1 lore.');

                // Should gain 1 lore
                expect(context.enigmaticInkcaster.exerted).toBe(true);
                expect(context.player1.lore).toBe(initialLore + 1);
            });
        });

        describe('Enigmatic Inkcaster\'s ability resets each turn', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['enigmatic inkcaster'],
                        hand: ['stitch_rock star', 'elsa_snow queen'],
                        inkwell: 10
                    }
                });
            });

            it('should not count cards played in previous turns', function () {
                const { context } = contextRef;

                // Play a card in first turn
                context.player1.clickCard(context.stitchRockStar);
                context.player1.clickPrompt('Play Stitch');
                expect(context.stitchRockStar).toBeInZone('character');

                // Pass to next turn (both players pass to end the round)
                context.player1.passAction();
                context.player2.passAction();

                // New round begins - item should be ready again
                expect(context.enigmaticInkcaster.exerted).toBe(false);

                // Activate ability without playing any cards this turn
                const initialLore = context.player1.lore;
                context.player1.clickCard(context.enigmaticInkcaster);
                context.player1.clickPrompt('[ITS OWN REWARD] — If you\'ve played 2 or more cards this turn, gain 1 lore.');

                // Should prompt that ability will have no effect
                expect(context.player1.currentPrompt().menuTitle).toContain('The ability "[ITS OWN REWARD] — If you\'ve played 2 or more cards this turn, gain 1 lore." will have no effect. Are you sure you want to use it?');
                context.player1.clickPrompt('Use it anyway');

                // Should not gain lore (cards from previous turn don't count)
                expect(context.enigmaticInkcaster.exerted).toBe(true);
                expect(context.player1.lore).toBe(initialLore);
            });
        });

        describe('Enigmatic Inkcaster should only count player\'s own cards', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['enigmatic inkcaster'],
                        hand: ['stitch_rock star'],
                        inkwell: 10
                    },
                    player2: {
                        hand: ['elsa_snow queen', 'ariel_adventurous collector'],
                        inkwell: 10
                    }
                });
            });

            it('should not count opponent\'s cards', function () {
                const { context } = contextRef;

                // Pass to player2
                context.player1.passAction();

                // Player2 plays two cards
                context.player2.clickCard(context.elsaSnowQueen);
                context.player2.clickPrompt('Play Elsa');
                context.player2.clickCard(context.arielAdventurousCollector);
                context.player2.clickPrompt('Play Ariel');

                context.player2.passAction();

                // Back to player1
                const initialLore = context.player1.lore;

                // Activate ability - opponent's cards should not count
                context.player1.clickCard(context.enigmaticInkcaster);
                context.player1.clickPrompt('[ITS OWN REWARD] — If you\'ve played 2 or more cards this turn, gain 1 lore.');

                // Should prompt that ability will have no effect
                expect(context.player1.currentPrompt().menuTitle).toContain('The ability "[ITS OWN REWARD] — If you\'ve played 2 or more cards this turn, gain 1 lore." will have no effect. Are you sure you want to use it?');
                context.player1.clickPrompt('Use it anyway');

                // Should not gain lore
                expect(context.enigmaticInkcaster.exerted).toBe(true);
                expect(context.player1.lore).toBe(initialLore);
            });
        });

        describe('Enigmatic Inkcaster when already exerted', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: [{ card: 'enigmatic inkcaster', exerted: true }],
                        hand: ['stitch_rock star'],
                        inkwell: 10
                    }
                });
            });

            it('should not be clickable when already exerted', function () {
                const { context } = contextRef;

                expect(context.enigmaticInkcaster.exerted).toBeTrue();

                // Exerted item should not be selectable
                expect(context.player1).not.toBeAbleToSelect(context.enigmaticInkcaster);
            });
        });
    });
});

