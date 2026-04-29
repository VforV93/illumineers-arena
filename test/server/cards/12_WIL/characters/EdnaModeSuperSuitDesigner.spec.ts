describe('Edna Mode Super Suit Designer', function () {
    integration(function (contextRef) {
        describe('[Key Accessory] - exert to ready chosen item', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['edna mode_super suit designer'],
                        item: [{ card: 'super suit', exerted: true }],
                        inkwell: 3
                    },
                    player2: {}
                });
            });

            it('should ready a chosen exerted item when Edna is exerted', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.ednaModeSuperSuitDesigner);
                context.player1.clickPrompt('[Key Accessory] <EXERT> — Ready chosen item.');

                context.player1.clickCard(context.superSuit);

                expect(context.ednaModeSuperSuitDesigner.exerted).toBeTrue();
                expect(context.superSuit.exerted).toBeFalse();
            });
        });

        describe('[All the Basics] - Ward while Super Suit is in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['edna mode_super suit designer'],
                        item: ['super suit'],
                        inkwell: 3
                    },
                    player2: {
                        hand: ['inner strength'],
                        inkwell: 3
                    }
                });
            });

            it('should have Ward while Super Suit is in play', function () {
                const { context } = contextRef;

                expect(context.ednaModeSuperSuitDesigner.hasSomeKeyword('ward')).toBeTrue();
            });

            it('should not be selectable by opponent effects while Super Suit is in play', function () {
                const { context } = contextRef;

                context.player1.passAction();

                context.player2.clickCard(context.innerStrength);
                context.player2.clickPrompt('Play Inner Strength');

                expect(context.player2).not.toBeAbleToSelect(context.ednaModeSuperSuitDesigner);
            });
        });

        describe('[All the Basics] - no Ward without Super Suit', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['edna mode_super suit designer'],
                        inkwell: 3
                    },
                    player2: {}
                });
            });

            it('should NOT have Ward when Super Suit is not in play', function () {
                const { context } = contextRef;

                expect(context.ednaModeSuperSuitDesigner.hasSomeKeyword('ward')).toBeFalse();
            });
        });
    });
});
