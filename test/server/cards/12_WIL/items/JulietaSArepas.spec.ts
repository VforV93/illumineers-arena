describe('Julieta\'s Arepas', function () {
    integration(function (contextRef) {
        // =====================================================================
        // [Flavorful Cure] — start of turn: remove up to 2 damage if Madrigal in play
        // =====================================================================
        describe('[Flavorful Cure] - removes up to 2 damage at start of turn when Madrigal is in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['julieta\'s arepas'],
                        character: ['agustin madrigal_exceptionally kind', { card: 'doc_bold knight', damage: 2 }],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should offer healing at the start of your turn when a Madrigal is in play', function () {
                const { context } = contextRef;

                expect(context.docBoldKnight.damage).toBe(2);

                // Advance to start of player1's next turn
                context.player1.passAction();
                context.player2.passAction();

                // [Flavorful Cure] triggers — Madrigal (Agustin) is in play
                context.player1.setDistributeHealingPromptState(new Map([
                    [context.docBoldKnight, 2]
                ]));

                expect(context.docBoldKnight.damage).toBe(0);
            });

            it('should allow partial healing (remove 1 of 2 damage)', function () {
                const { context } = contextRef;

                context.player1.passAction();
                context.player2.passAction();

                context.player1.setDistributeHealingPromptState(new Map([
                    [context.docBoldKnight, 1]
                ]));

                expect(context.docBoldKnight.damage).toBe(1);
            });
        });

        describe('[Flavorful Cure] - does NOT fire when no Madrigal is in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['julieta\'s arepas'],
                        character: [{ card: 'doc_bold knight', damage: 2 }],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should not offer healing when no Madrigal character is in play', function () {
                const { context } = contextRef;

                context.player1.passAction();
                context.player2.passAction();

                // No Madrigal in play — condition not met, no healing prompt
                expect(context.docBoldKnight.damage).toBe(2);
            });
        });

        // =====================================================================
        // [That Did the Trick] — exert for 1 lore if healed a character this turn
        // =====================================================================
        describe('[That Did the Trick] - gains 1 lore after healing a character this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['julieta\'s arepas'],
                        character: ['agustin madrigal_exceptionally kind', { card: 'doc_bold knight', damage: 2 }],
                        inkwell: 5,
                        lore: 0
                    },
                    player2: {}
                });
            });

            it('should gain 1 lore when exerted after healing a character this turn', function () {
                const { context } = contextRef;

                // Start of next turn — Flavorful Cure fires, heal Doc
                context.player1.passAction();
                context.player2.passAction();

                context.player1.setDistributeHealingPromptState(new Map([
                    [context.docBoldKnight, 1]
                ]));

                // Now exert arepas for That Did the Trick
                context.player1.clickCard(context.julietasArepas);
                context.player1.clickPrompt('[That Did the Trick] <EXERT> — If you removed damage from a character this turn, gain 1 lore.');

                expect(context.player1.lore).toBe(1);
                expect(context.julietasArepas.exerted).toBe(true);
            });
        });
    });
});
