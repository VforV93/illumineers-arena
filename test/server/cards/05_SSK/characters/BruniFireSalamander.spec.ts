describe('Bruni Fire Salamander', function () {
    integration(function (contextRef) {
        describe('[PARTING GIFT] When this character is banished, you may draw a card.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'bruni_fire salamander', exerted: true }],
                        deck: ['basil_practiced detective', 'banzai_taunting hyena']
                    },
                    player2: {
                        // Ariel has Evasive — can challenge Bruni who also has Evasive
                        character: ['ariel_adventurous collector']
                    }
                });
            });

            it('should allow drawing a card when Bruni is banished', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.passAction();

                // Ariel S:2 with Evasive challenges Bruni (W:2 → banished)
                context.player2.clickCard(context.arielAdventurousCollector);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.bruniFireSalamander);

                expect(context.bruniFireSalamander).toBeInZone('discard');
                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Trigger');

                expect(context.player1.hand.length).toBe(initialHandSize + 1);
            });

            it('should allow passing the draw', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.passAction();

                context.player2.clickCard(context.arielAdventurousCollector);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.bruniFireSalamander);

                expect(context.bruniFireSalamander).toBeInZone('discard');
                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Pass');

                expect(context.player1.hand.length).toBe(initialHandSize);
            });
        });
    });
});
