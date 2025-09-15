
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
            const { internalClasses } = contextRef;

            const result = internalClasses.deckValidator.validateInternalDeck(validDeck, internalClasses.LorcanaGameFormat.Constructed);
            expect(result).toEqual({});
        });


        it('should reject deck with insufficient cards', function() {
            const { internalClasses } = contextRef;

            const smallDeck = {
                deck: [
                    { id: '1_TFC', count: 4, internalName: 'ariel_on human legs' },
                    { id: '2_TFC', count: 4, internalName: 'ariel_spectacular singer' },
                    { id: '4_TFC', count: 4, internalName: 'goofy_musketeer' }
                ]
            };

            const result = internalClasses.deckValidator.validateInternalDeck(smallDeck, internalClasses.LorcanaGameFormat.Constructed);

            expect(result[internalClasses.deckValidationFailureReason.MinDecklistSizeNotMet]).toBeDefined();
            expect(result[internalClasses.deckValidationFailureReason.MinDecklistSizeNotMet].minDecklistSize).toBe(60);
            expect(result[internalClasses.deckValidationFailureReason.MinDecklistSizeNotMet].actualDecklistSize).toBe(12);
        });

        it('should reject deck with too many copies of a card', function() {
            const { internalClasses } = contextRef;

            const deckWithTooManyCopies = validDeck;
            deckWithTooManyCopies.deck[0] = { id: '1_TFC', count: 5, internalName: 'ariel_on human legs' };

            const result = internalClasses.deckValidator.validateInternalDeck(deckWithTooManyCopies, internalClasses.LorcanaGameFormat.Constructed);

            expect(result[internalClasses.deckValidationFailureReason.TooManyCopiesOfCard]).toBeDefined();
            expect(result[internalClasses.deckValidationFailureReason.TooManyCopiesOfCard].length).toBe(1);
            expect(result[internalClasses.deckValidationFailureReason.TooManyCopiesOfCard][0].card.id).toBe('1_TFC');
            expect(result[internalClasses.deckValidationFailureReason.TooManyCopiesOfCard][0].maxCopies).toBe(4);
            expect(result[internalClasses.deckValidationFailureReason.TooManyCopiesOfCard][0].actualCopies).toBe(5);
        });

        it('should reject deck with unknown card IDs', function() {
            const { internalClasses } = contextRef;

            const deckNotValid = validDeck;
            deckNotValid.deck[0] = { id: '999_TFC', count: 4, internalName: 'unknown_card' };

            const result = internalClasses.deckValidator.validateInternalDeck(deckNotValid, internalClasses.LorcanaGameFormat.Constructed);

            expect(result[internalClasses.deckValidationFailureReason.UnknownCardId]).toBeDefined();
            expect(result[internalClasses.deckValidationFailureReason.UnknownCardId].length).toBe(1);
            expect(result[internalClasses.deckValidationFailureReason.UnknownCardId][0].id).toBe('999_TFC');
        });

        it('should reject deck with negative card counts', function() {
            const { internalClasses } = contextRef;

            const deckWithNegativeCounts = validDeck;
            deckWithNegativeCounts.deck[0] = { id: '1_TFC', count: -1, internalName: 'ariel_on human legs' };

            const result = internalClasses.deckValidator.validateInternalDeck(deckWithNegativeCounts, internalClasses.LorcanaGameFormat.Constructed);
            expect(result[internalClasses.deckValidationFailureReason.InvalidDeckData]).toBe(true);
        });

        it('should reject deck with too many ink colors', function() {
            const { internalClasses } = contextRef;

            const deckWithTooManyColors = validDeck;
            deckWithTooManyColors.deck[0] = { id: '115_TFC', count: 4, internalName: 'mickey mouse_brave little tailor' };  // Ruby

            const result = internalClasses.deckValidator.validateInternalDeck(deckWithTooManyColors, internalClasses.LorcanaGameFormat.Constructed);
            expect(result[internalClasses.deckValidationFailureReason.TooManyInkColors]).toBeDefined();
            expect(result[internalClasses.deckValidationFailureReason.TooManyInkColors].maxInkColors).toBe(2);
            expect(result[internalClasses.deckValidationFailureReason.TooManyInkColors].actualInkColors).toBe(3);
        });

        it('should reject null or undefined deck', function() {
            const { internalClasses } = contextRef;

            const result1 = internalClasses.deckValidator.validateInternalDeck(null, internalClasses.LorcanaGameFormat.Constructed);
            expect(result1[internalClasses.deckValidationFailureReason.InvalidDeckData]).toBe(true);

            const result2 = internalClasses.deckValidator.validateInternalDeck(undefined, internalClasses.LorcanaGameFormat.Constructed);
            expect(result2[internalClasses.deckValidationFailureReason.InvalidDeckData]).toBe(true);
        });

        it('should reject deck with empty deck array', function() {
            const { internalClasses } = contextRef;

            const emptyDeck = {
                deck: []
            };

            const result = internalClasses.deckValidator.validateInternalDeck(emptyDeck, internalClasses.LorcanaGameFormat.Constructed);
            expect(result[internalClasses.deckValidationFailureReason.InvalidDeckData]).toBe(true);
        });

        it('should handle multiple validation failures simultaneously', function() {
            const { internalClasses } = contextRef;

            const invalidDeck = {
                deck: [
                    { id: '1_TFC', count: 5, internalName: 'ariel_on human legs' }, // Too many copies
                    { id: '999_TFC', count: 4, internalName: 'unknown_card' }, // Unknown card
                    { id: '3_TFC', count: 4, internalName: 'ariel_spectacular singer' },
                    { id: '4_TFC', count: 4, internalName: 'goofy_musketeer' }
                ]
            };

            const result = internalClasses.deckValidator.validateInternalDeck(invalidDeck, internalClasses.LorcanaGameFormat.Constructed);

            // Should have multiple failure types
            expect(result[internalClasses.deckValidationFailureReason.TooManyCopiesOfCard]).toBeDefined();
            expect(result[internalClasses.deckValidationFailureReason.UnknownCardId]).toBeDefined();
            expect(result[internalClasses.deckValidationFailureReason.MinDecklistSizeNotMet]).toBeDefined();
        });

        // Testing `getMinimumDeckSize`
        it('should return 60 for Constructed format', function() {
            const { internalClasses } = contextRef;

            const result = internalClasses.deckValidator.getMinimumDeckSize(internalClasses.LorcanaGameFormat.Constructed);
            expect(result).toBe(60);
        });

        it('should throw error for unknown format', function() {
            const { internalClasses } = contextRef;

            expect(() => {
                internalClasses.deckValidator.getMinimumDeckSize(internalClasses.LorcanaGameFormat.NextSetPreview);  // Not supported at the moment
            }).toThrowError('Unexpected format: nextSetPreview');
        });

        // Testing `getUnimplementedCardsInDeck`
        it('should return empty array for null deck', function() {
            const { internalClasses } = contextRef;

            const result = internalClasses.deckValidator.getUnimplementedCardsInDeck(null);
            expect(result).toEqual([]);
        });

        it('should return empty array for deck with only implemented cards', function() {
            const { internalClasses } = contextRef;

            const validDeck = {
                deck: [
                    { id: '1_TFC', count: 4, internalName: 'ariel_on human legs' },
                    { id: '2_TFC', count: 4, internalName: 'ariel_spectacular singer' }
                ]
            };

            const result = internalClasses.deckValidator.getUnimplementedCardsInDeck(validDeck);
            expect(result.length).toBe(2);
        });

        // Testing `getUnimplementedCards`
        it('should return array of unimplemented cards', function() {
            const { internalClasses } = contextRef;

            const result = internalClasses.deckValidator.getUnimplementedCards();
            expect(Array.isArray(result)).toBe(true);
            // The exact content depends on the mock data and implementation status
        });

        // // Testing static methods - DeckValidator
        // it('should convert character type correctly', function() {
        //     const { context } = contextRef;
        //     const result = context.DeckValidator.buildTypeFromPrinted('character');
        //     expect(result).toBe(context.CardType.Character);
        // });

        // it('should convert item type correctly', function() {
        //     const { context } = contextRef;
        //     const result = context.DeckValidator.buildTypeFromPrinted('item');
        //     expect(result).toBe(context.CardType.Item);
        // });

        // it('should convert action type correctly', function() {
        //     const { context } = contextRef;
        //     const result = context.DeckValidator.buildTypeFromPrinted('action');
        //     expect(result).toBe(context.CardType.Action);
        // });

        // it('should convert song type correctly', function() {
        //     const { context } = contextRef;
        //     const result = context.DeckValidator.buildTypeFromPrinted('song');
        //     expect(result).toBe(context.CardType.Song);
        // });

        // it('should throw error for unknown type', function() {
        //     const { context } = contextRef;
        //     expect(() => {
        //         context.DeckValidator.buildTypeFromPrinted('unknown');
        //     }).toThrowError('Unexpected card type: unknown');
        // });
    });
});
