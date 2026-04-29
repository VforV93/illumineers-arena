describe('Zipper Big Helper', function () {
    integration(function (contextRef) {
        describe('[Buzzing Enthusiasm] - adds Willpower to another character\'s Strength this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        // zipper: S=0, W=6
                        character: ['zipper_big helper', 'doc_bold knight'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should add Zipper\'s Willpower (6) to the chosen character\'s Strength', function () {
                const { context } = contextRef;

                const docBaseStrength = context.docBoldKnight.getStrength();

                // Quest with Zipper
                context.player1.clickCard(context.zipperBigHelper);
                context.player1.clickPrompt('Quest');

                // Optional ability fires — choose to trigger
                context.player1.clickPrompt('Trigger');

                // Choose Doc to receive Zipper's W as S bonus
                context.player1.clickCard(context.docBoldKnight);

                // Doc gains +6 Strength (Zipper's W=6)
                expect(context.docBoldKnight.getStrength()).toBe(docBaseStrength + 6);
            });

            it('should not apply bonus to Zipper itself', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.zipperBigHelper);
                context.player1.clickPrompt('Quest');

                context.player1.clickPrompt('Trigger');

                // Zipper should not be an available target for itself
                expect(context.player1).not.toBeAbleToSelectAllOf([context.zipperBigHelper]);
            });
        });

        describe('[Buzzing Enthusiasm] - passing does not apply bonus', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['zipper_big helper', 'doc_bold knight'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should not modify Strength when ability is passed', function () {
                const { context } = contextRef;

                const docBaseStrength = context.docBoldKnight.getStrength();

                context.player1.clickCard(context.zipperBigHelper);
                context.player1.clickPrompt('Quest');

                context.player1.clickPrompt('Pass');

                expect(context.docBoldKnight.getStrength()).toBe(docBaseStrength);
            });
        });
    });
});
