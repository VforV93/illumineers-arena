describe('Isabela Madrigal Caring Cultivator', function () {
    integration(function (contextRef) {
        describe('[Do No Wrong] - gains 1 lore per damage removed from own characters', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'isabela madrigal_caring cultivator',
                            { card: 'doc_bold knight', damage: 2 }
                        ],
                        hand: ['pluto_rescue dog'],
                        inkwell: 10,
                        lore: 0
                    },
                    player2: {}
                });
            });

            it('should gain lore equal to damage removed when healing a friendly character', function () {
                const { context } = contextRef;

                expect(context.player1Object.lore).toBe(0);

                // Play Pluto to remove damage from Doc
                context.player1.clickCard(context.plutoRescueDog);
                context.player1.clickPrompt('Play Pluto');

                // Pluto removes up to 3 damage — remove 2 from Doc
                context.player1.setDistributeHealingPromptState(new Map([
                    [context.docBoldKnight, 2]
                ]));

                // Isabela gains 2 lore (1 per damage removed)
                expect(context.player1Object.lore).toBe(2);
                expect(context.docBoldKnight.damage).toBe(0);
            });
        });

        describe('[Do No Wrong] - does not trigger on opponent\'s healing', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['isabela madrigal_caring cultivator'],
                        lore: 0
                    },
                    player2: {
                        character: [{ card: 'doc_bold knight', damage: 2 }],
                        hand: ['pluto_rescue dog'],
                        inkwell: 10
                    }
                });
            });

            it('should not gain lore when opponent heals their own characters', function () {
                const { context } = contextRef;

                context.player1.passAction();

                context.player2.clickCard(context.plutoRescueDog);
                context.player2.clickPrompt('Play Pluto');

                context.player2.setDistributeHealingPromptState(new Map([
                    [context.docBoldKnight, 2]
                ]));

                // Isabela should NOT have gained lore
                expect(context.player1Object.lore).toBe(0);
            });
        });
    });
});
