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
                abilities: [],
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
            const result = context.Card.checkHasNonKeywordRulesText(cardData);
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
            const result = context.Card.checkHasNonKeywordRulesText(cardData);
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
            const result = context.Card.checkHasNonKeywordRulesText(cardData);
            expect(result).toBe(false);
        });
    });
});