describe('Card tests', function() {
    // Testing `checkHasNonAbilityRulesText`
    integration(function (contextRef) {
        it('should return true for card with rules text', function() {
            const { context } = contextRef;
            const validCardData = {
                id: 'test',
                name: 'Test Card',
                subtitle: null,
                type: context.CardType.Character,
                ink_cost: 1,
                ink_convertible: true,
                ink_colors: [context.InkColor.Amber],
                strength: 1,
                willpower: 1,
                keywords: [],
                subtypes: [],
                rules_text: 'Some rules text',
                flavor_text: 'Test flavor',
                rarity: context.Rarity.Common,
                set_id: { set: 'TFC', number: 1 },
                internal_name: 'test card'
            };

            const result = context.Card.checkHasNonKeywordRulesText(validCardData);
            expect(result).toBe(true);
        });

        it('should return true for card with keywords', function() {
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
                keywords: ['Some keywords'],
                subtypes: [],
                rules_text: '',
                flavor_text: 'Test flavor',
                rarity: context.Rarity.Common,
                set_id: { set: 'TFC', number: 1 },
                internal_name: 'test card'
            };
            const result = context.Card.checkHasNonKeywordRulesText(cardData);
            expect(result).toBe(true);
        });

        it('should return false for card with no rules text and no keywords', function() {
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
                keywords: [],
                subtypes: [],
                rules_text: '',
                flavor_text: 'Test flavor',
                rarity: context.Rarity.Common,
                set_id: { set: 'TFC', number: 1 },
                internal_name: 'test card'
            };
            const result = context.Card.checkHasNonKeywordRulesText(cardData);
            expect(result).toBe(false);
        });

        it('should return false for card with null rules text and null keywords', function() {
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
                keywords: null,
                subtypes: [],
                rules_text: null,
                flavor_text: 'Test flavor',
                rarity: context.Rarity.Common,
                set_id: { set: 'TFC', number: 1 },
                internal_name: 'test card'
            };
            const result = context.Card.checkHasNonKeywordRulesText(cardData);
            expect(result).toBe(false);
        });

        it('should convert character type correctly', function() {
            const { context } = contextRef;
            const result = context.Card.buildTypeFromPrinted('character');
            expect(result).toBe(context.CardType.Character);
        });

        it('should convert item type correctly', function() {
            const { context } = contextRef;
            const result = context.Card.buildTypeFromPrinted('item');
            expect(result).toBe(context.CardType.Item);
        });

        it('should convert action type correctly', function() {
            const { context } = contextRef;
            const result = context.Card.buildTypeFromPrinted('action');
            expect(result).toBe(context.CardType.Action);
        });

        it('should convert song type correctly', function() {
            const { context } = contextRef;
            const result = context.Card.buildTypeFromPrinted('song');
            expect(result).toBe(context.CardType.Song);
        });

        it('should throw error for unknown type', function() {
            const { context } = contextRef;
            expect(() => {
                context.Card.buildTypeFromPrinted('unknown');
            }).toThrowError('Unexpected card type: unknown');
        });
    });
});