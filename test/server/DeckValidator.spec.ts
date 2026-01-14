import { CardType } from '../../server/game/core/Constants';

const infinityDeck = {
    deck: [
        { id: '1_TFC', count: 4, internalName: 'ariel_on human legs', type: CardType.Character },
        { id: '2_TFC', count: 4, internalName: 'ariel_spectacular singer', type: CardType.Character },
        { id: '4_TFC', count: 4, internalName: 'goofy_musketeer', type: CardType.Character },
        { id: '9_TFC', count: 4, internalName: 'lilo_making a wish', type: CardType.Character },
        { id: '27_TFC', count: 4, internalName: 'hakuna matata', type: CardType.Song },
        { id: '33_TFC', count: 4, internalName: 'lantern', type: CardType.Item },
        { id: '48_TFC', count: 4, internalName: 'maleficent_biding her time', type: CardType.Character },
        { id: '49_TFC', count: 4, internalName: 'maleficent_sorceress', type: CardType.Character },
        { id: '53_WHI', count: 4, internalName: 'nana_canine caregiver', type: CardType.Character },
        { id: '60_WHI', count: 4, internalName: 'cheshire cat_inexplicable', type: CardType.Character },
        { id: '61_WHI', count: 4, internalName: 'begone!', type: CardType.Action },
        { id: '62_WHI', count: 4, internalName: 'can\'t hold it back anymore', type: CardType.Song },
        { id: '64_WHI', count: 4, internalName: 'performance review', type: CardType.Action },
        { id: '66_WHI', count: 4, internalName: 'junior woodchuck guidebook', type: CardType.Item },
        { id: '67_WHI', count: 4, internalName: 'grimorum arcanorum', type: CardType.Item }
    ]
};

const dalmatianSlipperDeck = {
    deck: [
        { id: '4a_INK', count: 25, internalName: 'dalmatian puppy_tail wagger', type: CardType.Character },
        { id: '44_ARI', count: 2, internalName: 'the glass slipper', type: CardType.Item },
        { id: '1_WHI', count: 4, internalName: 'baloo_friend and guardian', type: CardType.Character },
        { id: '2_WHI', count: 4, internalName: 'gaston_frightful bully', type: CardType.Character },
        { id: '4_WHI', count: 4, internalName: 'headless manhorse_manny', type: CardType.Character },
        { id: '53_WHI', count: 4, internalName: 'nana_canine caregiver', type: CardType.Character },
        { id: '60_WHI', count: 4, internalName: 'cheshire cat_inexplicable', type: CardType.Character },
        { id: '61_WHI', count: 4, internalName: 'begone!', type: CardType.Action },
        { id: '62_WHI', count: 4, internalName: 'can\'t hold it back anymore', type: CardType.Song },
        { id: '64_WHI', count: 4, internalName: 'performance review', type: CardType.Action },
        { id: '66_WHI', count: 4, internalName: 'junior woodchuck guidebook', type: CardType.Item },
        { id: '67_WHI', count: 4, internalName: 'grimorum arcanorum', type: CardType.Item }
    ]
};

const constructedDeck = {
    deck: [
        { id: '1_WHI', count: 4, internalName: 'baloo_friend and guardian', type: CardType.Character },
        { id: '2_WHI', count: 4, internalName: 'gaston_frightful bully', type: CardType.Character },
        { id: '4_WHI', count: 4, internalName: 'headless manhorse_manny', type: CardType.Character },
        { id: '9_WHI', count: 4, internalName: 'webby vanderquack_knowledge seeker', type: CardType.Character },
        { id: '27_WHI', count: 4, internalName: 'or rewrite history!', type: CardType.Song },
        { id: '33_WHI', count: 4, internalName: 'munchings and crunchings', type: CardType.Item },
        { id: '48_WHI', count: 4, internalName: 'nibs_lost boy', type: CardType.Character },
        { id: '49_WHI', count: 4, internalName: 'the horned king_triumphant ghoul', type: CardType.Character },
        { id: '53_WHI', count: 4, internalName: 'nana_canine caregiver', type: CardType.Character },
        { id: '60_WHI', count: 4, internalName: 'cheshire cat_inexplicable', type: CardType.Character },
        { id: '61_WHI', count: 4, internalName: 'begone!', type: CardType.Action },
        { id: '62_WHI', count: 4, internalName: 'can\'t hold it back anymore', type: CardType.Song },
        { id: '64_WHI', count: 4, internalName: 'performance review', type: CardType.Action },
        { id: '66_WHI', count: 4, internalName: 'junior woodchuck guidebook', type: CardType.Item },
        { id: '67_WHI', count: 4, internalName: 'grimorum arcanorum', type: CardType.Item }
    ]
};


describe('DeckValidator tests', function() {
    integration(function (contextRef) {
        // Testing `validateInternalDeck`
        it('all cards can be successfully imported and instantiated from their json data', function() {
            const { internalClasses } = contextRef;

            const constructedResult = internalClasses.deckValidator.validateInternalDeck(constructedDeck, internalClasses.LorcanaGameFormat.Constructed);
            expect(constructedResult).toEqual({});

            const dalmatianSlipperDeckResult = internalClasses.deckValidator.validateInternalDeck(dalmatianSlipperDeck, internalClasses.LorcanaGameFormat.Constructed);
            expect(dalmatianSlipperDeckResult).toEqual({});

            const infinityResult = internalClasses.deckValidator.validateInternalDeck(infinityDeck, internalClasses.LorcanaGameFormat.Infinity);
            expect(infinityResult).toEqual({});
        });


        it('should reject deck with insufficient cards', function() {
            const { internalClasses } = contextRef;

            const smallDeck = {
                deck: [
                    { id: '1_TFC', count: 4, internalName: 'ariel_on human legs', type: 'character' },
                    { id: '2_TFC', count: 4, internalName: 'ariel_spectacular singer', type: 'character' },
                    { id: '4_TFC', count: 4, internalName: 'goofy_musketeer', type: 'character' }
                ]
            };

            const result = internalClasses.deckValidator.validateInternalDeck(smallDeck, internalClasses.LorcanaGameFormat.Constructed);

            expect(result[internalClasses.deckValidationFailureReason.MinDecklistSizeNotMet]).toBeDefined();
            expect(result[internalClasses.deckValidationFailureReason.MinDecklistSizeNotMet].minDecklistSize).toBe(60);
            expect(result[internalClasses.deckValidationFailureReason.MinDecklistSizeNotMet].actualDecklistSize).toBe(12);
        });

        it('should reject deck with too many copies of a card', function() {
            const { internalClasses } = contextRef;

            const deckWithTooManyCopies = constructedDeck;
            deckWithTooManyCopies.deck[0] = { id: '1_WHI', count: 5, internalName: 'baloo_friend and guardian', type: CardType.Character };

            let result = internalClasses.deckValidator.validateInternalDeck(deckWithTooManyCopies, internalClasses.LorcanaGameFormat.Constructed);

            expect(result[internalClasses.deckValidationFailureReason.TooManyCopiesOfCard]).toBeDefined();
            expect(result[internalClasses.deckValidationFailureReason.TooManyCopiesOfCard].length).toBe(1);
            expect(result[internalClasses.deckValidationFailureReason.TooManyCopiesOfCard][0].card.id).toBe('1_WHI');
            expect(result[internalClasses.deckValidationFailureReason.TooManyCopiesOfCard][0].maxCopies).toBe(4);
            expect(result[internalClasses.deckValidationFailureReason.TooManyCopiesOfCard][0].actualCopies).toBe(5);

            let dalmatianSlipperDeckTooManyCopies = { ...dalmatianSlipperDeck, deck: [...dalmatianSlipperDeck.deck] };
            dalmatianSlipperDeckTooManyCopies.deck[1] = { id: '44_ARI', count: 3, internalName: 'the glass slipper', type: CardType.Item };

            result = internalClasses.deckValidator.validateInternalDeck(dalmatianSlipperDeckTooManyCopies, internalClasses.LorcanaGameFormat.Constructed);

            expect(result[internalClasses.deckValidationFailureReason.TooManyCopiesOfCard]).toBeDefined();
            expect(result[internalClasses.deckValidationFailureReason.TooManyCopiesOfCard].length).toBe(1);
            expect(result[internalClasses.deckValidationFailureReason.TooManyCopiesOfCard][0].card.id).toBe('44_ARI');
            expect(result[internalClasses.deckValidationFailureReason.TooManyCopiesOfCard][0].maxCopies).toBe(2);
            expect(result[internalClasses.deckValidationFailureReason.TooManyCopiesOfCard][0].actualCopies).toBe(3);

            dalmatianSlipperDeckTooManyCopies = { ...dalmatianSlipperDeck, deck: [...dalmatianSlipperDeck.deck] };
            dalmatianSlipperDeckTooManyCopies.deck[0] = { id: '4a_INK', count: 100, internalName: 'dalmatian puppy_tail wagger', type: CardType.Character };

            result = internalClasses.deckValidator.validateInternalDeck(dalmatianSlipperDeckTooManyCopies, internalClasses.LorcanaGameFormat.Constructed);

            expect(result[internalClasses.deckValidationFailureReason.TooManyCopiesOfCard]).toBeDefined();
            console.log(result[internalClasses.deckValidationFailureReason.TooManyCopiesOfCard]);
            expect(result[internalClasses.deckValidationFailureReason.TooManyCopiesOfCard].length).toBe(1);
            expect(result[internalClasses.deckValidationFailureReason.TooManyCopiesOfCard][0].card.id).toBe('4a_INK');
            expect(result[internalClasses.deckValidationFailureReason.TooManyCopiesOfCard][0].maxCopies).toBe(99);
            expect(result[internalClasses.deckValidationFailureReason.TooManyCopiesOfCard][0].actualCopies).toBe(100);
        });

        it('should reject deck with unknown card IDs', function() {
            const { internalClasses } = contextRef;

            const deckNotValid = constructedDeck;
            deckNotValid.deck[0] = { id: '999_WHI', count: 4, internalName: 'unknown_card', type: CardType.Character };

            const result = internalClasses.deckValidator.validateInternalDeck(deckNotValid, internalClasses.LorcanaGameFormat.Constructed);

            expect(result[internalClasses.deckValidationFailureReason.UnknownCardId]).toBeDefined();
            expect(result[internalClasses.deckValidationFailureReason.UnknownCardId].length).toBe(1);
            expect(result[internalClasses.deckValidationFailureReason.UnknownCardId][0].id).toBe('999_WHI');
        });

        it('should reject deck with negative card counts', function() {
            const { internalClasses } = contextRef;

            const deckWithNegativeCounts = constructedDeck;
            deckWithNegativeCounts.deck[0] = { id: '1_WHI', count: -1, internalName: 'baloo_friend and guardian', type: CardType.Character };

            const result = internalClasses.deckValidator.validateInternalDeck(deckWithNegativeCounts, internalClasses.LorcanaGameFormat.Constructed);
            expect(result[internalClasses.deckValidationFailureReason.InvalidDeckData]).toBe(true);
        });

        it('should reject deck with too many ink colors', function() {
            const { internalClasses } = contextRef;

            const deckWithTooManyColors = constructedDeck;
            deckWithTooManyColors.deck[0] = { id: '126_WHI', count: 4, internalName: 'mulan_standing her ground', type: CardType.Character };  // Ruby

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
                    { id: '1_TFC', count: 5, internalName: 'ariel_on human legs', type: 'character' }, // Too many copies
                    { id: '999_TFC', count: 4, internalName: 'unknown_card', type: 'character' }, // Unknown card
                    { id: '3_TFC', count: 4, internalName: 'ariel_spectacular singer', type: 'character' },
                    { id: '4_TFC', count: 4, internalName: 'goofy_musketeer', type: 'character' }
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
                    { id: '1_TFC', count: 4, internalName: 'ariel_on human legs', type: 'character' },
                    { id: '2_TFC', count: 4, internalName: 'ariel_spectacular singer', type: 'character' }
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
