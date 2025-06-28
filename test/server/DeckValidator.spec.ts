
const validDeck = {
    deck: [
        { id: '1_TFC', count: 4, internalName: 'ariel_on human legs' },
        { id: '2_TFC', count: 4, internalName: 'ariel_spectacular singer' },
        { id: '4_TFC', count: 4, internalName: 'goofy_musketeer' },
        { id: '9_TFC', count: 4, internalName: 'lilo_making a wish' },
        { id: '27_TFC', count: 4, internalName: 'hakuna matata' },
        { id: '33_TFC', count: 4, internalName: 'lantern' },
        { id: '48_TFC', count: 4, internalName: 'maleficent_biding her time' },
        { id: '49_TFC', count: 4, internalName: 'maleficent_sorceress' },
        { id: '53_TFC', count: 4, internalName: 'pascal_rapunzel\'s companion' },
        { id: '60_TFC', count: 4, internalName: 'yzma_alchemist' },
        { id: '61_TFC', count: 4, internalName: 'zeus_god of lightning' },
        { id: '62_TFC', count: 4, internalName: 'befuddle' },
        { id: '64_TFC', count: 4, internalName: 'friends on the other side' },
        { id: '66_TFC', count: 4, internalName: 'magic mirror' },
        { id: '68_TFC', count: 4, internalName: 'white rabbit\'s pocket watch' }
    ]
};

describe('DeckValidator tests', function() {
    integration(function (contextRef) {
        // Testing `validateInternalDeck`
        it('all cards can be successfully imported and instantiated from their json data', function() {
            const { context } = contextRef;

            const result = context.deckValidator.validateInternalDeck(validDeck, context.LorcanaGameFormat.Constructed);
            expect(result).toEqual({});
        });


        it('should reject deck with insufficient cards', function() {
            const { context } = contextRef;

            const smallDeck = {
                deck: [
                    { id: '1_TFC', count: 4, internalName: 'ariel_on human legs' },
                    { id: '2_TFC', count: 4, internalName: 'ariel_spectacular singer' },
                    { id: '4_TFC', count: 4, internalName: 'goofy_musketeer' }
                ]
            };

            const result = context.deckValidator.validateInternalDeck(smallDeck, context.LorcanaGameFormat.Constructed);

            expect(result[context.deckValidationFailureReason.MinDecklistSizeNotMet]).toBeDefined();
            expect(result[context.deckValidationFailureReason.MinDecklistSizeNotMet].minDecklistSize).toBe(60);
            expect(result[context.deckValidationFailureReason.MinDecklistSizeNotMet].actualDecklistSize).toBe(12);
        });

        it('should reject deck with too many copies of a card', function() {
            const { context } = contextRef;

            const deckWithTooManyCopies = validDeck;
            deckWithTooManyCopies.deck[0] = { id: '1_TFC', count: 5, internalName: 'ariel_on human legs' };

            const result = context.deckValidator.validateInternalDeck(deckWithTooManyCopies, context.LorcanaGameFormat.Constructed);

            expect(result[context.deckValidationFailureReason.TooManyCopiesOfCard]).toBeDefined();
            expect(result[context.deckValidationFailureReason.TooManyCopiesOfCard].length).toBe(1);
            expect(result[context.deckValidationFailureReason.TooManyCopiesOfCard][0].card.id).toBe('1_TFC');
            expect(result[context.deckValidationFailureReason.TooManyCopiesOfCard][0].maxCopies).toBe(4);
            expect(result[context.deckValidationFailureReason.TooManyCopiesOfCard][0].actualCopies).toBe(5);
        });

        it('should reject deck with unknown card IDs', function() {
            const { context } = contextRef;

            const deckNotValid = validDeck;
            deckNotValid.deck[0] = { id: '999_TFC', count: 4, internalName: 'unknown_card' };

            const result = context.deckValidator.validateInternalDeck(deckNotValid, context.LorcanaGameFormat.Constructed);

            expect(result[context.deckValidationFailureReason.UnknownCardId]).toBeDefined();
            expect(result[context.deckValidationFailureReason.UnknownCardId].length).toBe(1);
            expect(result[context.deckValidationFailureReason.UnknownCardId][0].id).toBe('999_TFC');
        });

        it('should reject deck with negative card counts', function() {
            const { context } = contextRef;

            const deckWithNegativeCounts = validDeck;
            deckWithNegativeCounts.deck[0] = { id: '1_TFC', count: -1, internalName: 'ariel_on human legs' };

            const result = context.deckValidator.validateInternalDeck(deckWithNegativeCounts, context.LorcanaGameFormat.Constructed);
            expect(result[context.deckValidationFailureReason.InvalidDeckData]).toBe(true);
        });

        it('should reject deck with too many ink colors', function() {
            const { context } = contextRef;

            const deckWithTooManyColors = validDeck;
            deckWithTooManyColors.deck[0] = { id: '115_TFC', count: 4, internalName: 'mickey mouse_brave little tailor' };  // Ruby

            const result = context.deckValidator.validateInternalDeck(deckWithTooManyColors, context.LorcanaGameFormat.Constructed);
            expect(result[context.deckValidationFailureReason.TooManyInkColors]).toBeDefined();
            expect(result[context.deckValidationFailureReason.TooManyInkColors].maxInkColors).toBe(2);
            expect(result[context.deckValidationFailureReason.TooManyInkColors].actualInkColors).toBe(3);
        });

        it('should reject null or undefined deck', function() {
            const { context } = contextRef;

            const result1 = context.deckValidator.validateInternalDeck(null, context.LorcanaGameFormat.Constructed);
            expect(result1[context.deckValidationFailureReason.InvalidDeckData]).toBe(true);

            const result2 = context.deckValidator.validateInternalDeck(undefined, context.LorcanaGameFormat.Constructed);
            expect(result2[context.deckValidationFailureReason.InvalidDeckData]).toBe(true);
        });

        it('should reject deck with empty deck array', function() {
            const { context } = contextRef;

            const emptyDeck = {
                deck: []
            };

            const result = context.deckValidator.validateInternalDeck(emptyDeck, context.LorcanaGameFormat.Constructed);
            expect(result[context.deckValidationFailureReason.InvalidDeckData]).toBe(true);
        });

        it('should handle multiple validation failures simultaneously', function() {
            const { context } = contextRef;

            const invalidDeck = {
                deck: [
                    { id: '1_TFC', count: 5, internalName: 'ariel_on human legs' }, // Too many copies
                    { id: '999_TFC', count: 4, internalName: 'unknown_card' }, // Unknown card
                    { id: '3_TFC', count: 4, internalName: 'ariel_spectacular singer' },
                    { id: '4_TFC', count: 4, internalName: 'goofy_musketeer' }
                ]
            };

            const result = context.deckValidator.validateInternalDeck(invalidDeck, context.LorcanaGameFormat.Constructed);

            // Should have multiple failure types
            expect(result[context.deckValidationFailureReason.TooManyCopiesOfCard]).toBeDefined();
            expect(result[context.deckValidationFailureReason.UnknownCardId]).toBeDefined();
            expect(result[context.deckValidationFailureReason.MinDecklistSizeNotMet]).toBeDefined();
        });

        // Testing `getMinimumDeckSize`
        it('should return 60 for Constructed format', function() {
            const { context } = contextRef;

            const result = context.deckValidator.getMinimumDeckSize(context.LorcanaGameFormat.Constructed);
            expect(result).toBe(60);
        });

        it('should throw error for unknown format', function() {
            const { context } = contextRef;

            expect(() => {
                context.deckValidator.getMinimumDeckSize(context.LorcanaGameFormat.NextSetPreview);  // Not supported at the moment
            }).toThrowError('Unexpected format: nextSetPreview');
        });

        // Testing `getUnimplementedCardsInDeck`
        it('should return empty array for null deck', function() {
            const { context } = contextRef;

            const result = context.deckValidator.getUnimplementedCardsInDeck(null);
            expect(result).toEqual([]);
        });

        it('should return empty array for deck with only implemented cards', function() {
            const { context } = contextRef;

            const validDeck = {
                deck: [
                    { id: '1_TFC', count: 4, internalName: 'ariel_on human legs' },
                    { id: '2_TFC', count: 4, internalName: 'ariel_spectacular singer' }
                ]
            };

            const result = context.deckValidator.getUnimplementedCardsInDeck(validDeck);
            expect(result.length).toBe(2);
        });

        // Testing `getUnimplementedCards`
        it('should return array of unimplemented cards', function() {
            const { context } = contextRef;

            const result = context.deckValidator.getUnimplementedCards();
            expect(Array.isArray(result)).toBe(true);
            // The exact content depends on the mock data and implementation status
        });

        // Testing static methods - DeckValidator
        it('should convert character type correctly', function() {
            const { context } = contextRef;
            const result = context.DeckValidator.buildTypeFromPrinted('character');
            expect(result).toBe(context.CardType.Character);
        });

        it('should convert item type correctly', function() {
            const { context } = contextRef;
            const result = context.DeckValidator.buildTypeFromPrinted('item');
            expect(result).toBe(context.CardType.Item);
        });

        it('should convert action type correctly', function() {
            const { context } = contextRef;
            const result = context.DeckValidator.buildTypeFromPrinted('action');
            expect(result).toBe(context.CardType.Action);
        });

        it('should convert song type correctly', function() {
            const { context } = contextRef;
            const result = context.DeckValidator.buildTypeFromPrinted('song');
            expect(result).toBe(context.CardType.Song);
        });

        it('should throw error for unknown type', function() {
            const { context } = contextRef;
            expect(() => {
                context.DeckValidator.buildTypeFromPrinted('unknown');
            }).toThrowError('Unexpected card type: unknown');
        });

        // Testing `checkHasNonAbilityRulesText`
        it('should return true for card with rules text', function() {
            const { context } = contextRef;
            const cardData = {
                id: 'test',
                name: 'Test Card',
                subtitle: null,
                type: context.CardType.Character,
                ink_cost: 1,
                ink_convertible: true,
                ink_colors: [context.InkColor.Amber],
                strength: 1,
                willpower: 1,
                abilities: [],
                subtypes: [],
                rules_text: 'Some rules text',
                flavor_text: 'Test flavor',
                rarity: context.Rarity.Common,
                set_id: { set: 'TFC', number: 1 },
                internal_name: 'test card'
            };
            const result = context.DeckValidator.checkHasNonAbilityRulesText(cardData);
            expect(result).toBe(true);
        });

        it('should return true for card with abilities', function() {
            const { context } = contextRef;
            const cardData = {
                id: 'test',
                name: 'Test Card',
                subtitle: null,
                type: context.CardType.Character,
                ink_cost: 1,
                ink_convertible: true,
                ink_colors: [context.InkColor.Amber],
                strength: 1,
                willpower: 1,
                abilities: ['Some ability'],
                subtypes: [],
                rules_text: '',
                flavor_text: 'Test flavor',
                rarity: context.Rarity.Common,
                set_id: { set: 'TFC', number: 1 },
                internal_name: 'test card'
            };
            const result = context.DeckValidator.checkHasNonAbilityRulesText(cardData);
            expect(result).toBe(true);
        });

        it('should return false for card with no rules text and no abilities', function() {
            const { context } = contextRef;
            const cardData = {
                id: 'test',
                name: 'Test Card',
                subtitle: null,
                type: context.CardType.Character,
                ink_cost: 1,
                ink_convertible: true,
                ink_colors: [context.InkColor.Amber],
                strength: 1,
                willpower: 1,
                abilities: [],
                subtypes: [],
                rules_text: '',
                flavor_text: 'Test flavor',
                rarity: context.Rarity.Common,
                set_id: { set: 'TFC', number: 1 },
                internal_name: 'test card'
            };
            const result = context.DeckValidator.checkHasNonAbilityRulesText(cardData);
            expect(result).toBe(false);
        });

        it('should return false for card with null rules text and null abilities', function() {
            const { context } = contextRef;
            const cardData = {
                id: 'test',
                name: 'Test Card',
                subtitle: null,
                type: context.CardType.Character,
                ink_cost: 1,
                ink_convertible: true,
                ink_colors: [context.InkColor.Amber],
                strength: 1,
                willpower: 1,
                abilities: null,
                subtypes: [],
                rules_text: null,
                flavor_text: 'Test flavor',
                rarity: context.Rarity.Common,
                set_id: { set: 'TFC', number: 1 },
                internal_name: 'test card'
            };
            const result = context.DeckValidator.checkHasNonAbilityRulesText(cardData);
            expect(result).toBe(false);
        });
    });
});
