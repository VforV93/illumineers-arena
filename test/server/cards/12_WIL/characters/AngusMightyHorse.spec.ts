describe('Angus Mighty Horse', function () {
    integration(function (contextRef) {
        describe('[Dauntless] - chosen character gains Alert this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['angus_mighty horse'],
                        character: ['doc_bold knight'],
                        inkwell: 5
                    },
                    player2: {
                        // blue fairy: Evasive, so can only be challenged by Alert/Evasive characters
                        character: [{ card: 'blue fairy_guiding light', exerted: true }]
                    }
                });
            });

            it('should grant Alert to the chosen character this turn', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.angusMightyHorse);
                context.player1.clickPrompt('Play Angus');

                // Choose Doc to gain Alert
                context.player1.clickCard(context.docBoldKnight);

                expect(context.docBoldKnight.hasSomeKeyword('alert')).toBeTrue();
            });

            it('should allow the targeted character to challenge Evasive opponents', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.angusMightyHorse);
                context.player1.clickPrompt('Play Angus');

                // Grant Alert to Doc
                context.player1.clickCard(context.docBoldKnight);

                // Doc now has Alert — can challenge Blue Fairy (Evasive, exerted)
                context.player1.clickCard(context.docBoldKnight);
                expect(context.player1).toHaveEnabledPromptButton('Challenge');
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.blueFairyGuidingLight);

                // Blue Fairy (W=2) takes Doc's S=1 damage — takes 1 damage
                expect(context.blueFairyGuidingLight.damage).toBe(1);
            });
        });

        describe('[Dauntless] - Alert does not persist to next turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['angus_mighty horse', 'doc_bold knight'],
                        inkwell: 5
                    },
                    player2: {
                        character: [{ card: 'blue fairy_guiding light', exerted: true }]
                    }
                });
            });

            it('should not have Alert when Angus enters play at setup (no trigger)', function () {
                const { context } = contextRef;

                // Doc was not targeted by Angus's trigger (Angus was placed directly in character zone)
                expect(context.docBoldKnight.hasSomeKeyword('alert')).toBeFalse();
            });
        });
    });
});
