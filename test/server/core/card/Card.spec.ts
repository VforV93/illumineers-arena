describe('Card tests', function() {
    // Testing `checkHasNonAbilityRulesText`
    integration(function (internalClassesRef) {
        it('should return true for card with rules text', function() {
            const { internalClasses } = internalClassesRef;
            const validCardData = {
                id: 'test',
                name: 'Test Card',
                subtitle: null,
                type: internalClasses.CardType.Character,
                ink_cost: 1,
                ink_convertible: true,
                ink_colors: [internalClasses.InkColor.Amber],
                strength: 1,
                willpower: 1,
                keywords: [],
                subtypes: [],
                rules_text: 'Some rules text',
                flavor_text: 'Test flavor',
                rarity: internalClasses.Rarity.Common,
                set_id: { set: 'TFC', number: 1 },
                internal_name: 'test card'
            };

            const result = internalClasses.Card.checkHasNonKeywordRulesText(validCardData);
            expect(result).toBe(true);
        });

        it('should return true for card with keywords', function() {
            const { internalClasses } = internalClassesRef;
            const cardData = {
                id: 'test',
                name: 'Test Card',
                subtitle: null,
                type: internalClasses.CardType.Character,
                ink_cost: 1,
                ink_convertible: true,
                ink_colors: [internalClasses.InkColor.Amber],
                strength: 1,
                willpower: 1,
                keywords: ['Some keywords'],
                subtypes: [],
                rules_text: '',
                flavor_text: 'Test flavor',
                rarity: internalClasses.Rarity.Common,
                set_id: { set: 'TFC', number: 1 },
                internal_name: 'test card'
            };
            const result = internalClasses.Card.checkHasNonKeywordRulesText(cardData);
            expect(result).toBe(true);
        });

        it('should return false for card with no rules text and no keywords', function() {
            const { internalClasses } = internalClassesRef;
            const cardData = {
                id: 'test',
                name: 'Test Card',
                subtitle: null,
                type: internalClasses.CardType.Character,
                ink_cost: 1,
                ink_convertible: true,
                ink_colors: [internalClasses.InkColor.Amber],
                strength: 1,
                willpower: 1,
                keywords: [],
                subtypes: [],
                rules_text: '',
                flavor_text: 'Test flavor',
                rarity: internalClasses.Rarity.Common,
                set_id: { set: 'TFC', number: 1 },
                internal_name: 'test card'
            };
            const result = internalClasses.Card.checkHasNonKeywordRulesText(cardData);
            expect(result).toBe(false);
        });

        it('should return false for card with null rules text and null keywords', function() {
            const { internalClasses } = internalClassesRef;
            const cardData = {
                id: 'test',
                name: 'Test Card',
                subtitle: null,
                type: internalClasses.CardType.Character,
                ink_cost: 1,
                ink_convertible: true,
                ink_colors: [internalClasses.InkColor.Amber],
                strength: 1,
                willpower: 1,
                keywords: null,
                subtypes: [],
                rules_text: null,
                flavor_text: 'Test flavor',
                rarity: internalClasses.Rarity.Common,
                set_id: { set: 'TFC', number: 1 },
                internal_name: 'test card'
            };
            const result = internalClasses.Card.checkHasNonKeywordRulesText(cardData);
            expect(result).toBe(false);
        });

        it('should convert character type correctly', function() {
            const { internalClasses } = internalClassesRef;
            const result = internalClasses.Card.buildTypeFromPrinted('character');
            expect(result).toBe(internalClasses.CardType.Character);
        });

        it('should convert item type correctly', function() {
            const { internalClasses } = internalClassesRef;
            const result = internalClasses.Card.buildTypeFromPrinted('item');
            expect(result).toBe(internalClasses.CardType.Item);
        });

        it('should convert action type correctly', function() {
            const { internalClasses } = internalClassesRef;
            const result = internalClasses.Card.buildTypeFromPrinted('action');
            expect(result).toBe(internalClasses.CardType.Action);
        });

        it('should convert song type correctly', function() {
            const { internalClasses } = internalClassesRef;
            const result = internalClasses.Card.buildTypeFromPrinted('song');
            expect(result).toBe(internalClasses.CardType.Song);
        });

        it('should throw error for unknown type', function() {
            const { internalClasses } = internalClassesRef;
            expect(() => {
                internalClasses.Card.buildTypeFromPrinted('unknown');
            }).toThrowError('Unexpected card type: unknown');
        });
    });
});