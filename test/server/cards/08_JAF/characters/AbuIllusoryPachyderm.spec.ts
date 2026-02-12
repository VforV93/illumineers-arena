describe('Abu - Illusory Pachyderm', function() {
    integration(function(contextRef) {
        describe('[GRASPING TRUNK] Whenever this character quests, gain lore equal to the lore of chosen opposing character.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['abu_illusory pachyderm'],
                        deck: ['elsa_snow queen', 'doc_bold knight', 'basil_practiced detective']
                    },
                    player2: {
                        character: ['cheshire cat_inexplicable', { card: 'doc_bold knight', damage: 1 }]
                    }
                });
            });

            it('should gain lore equal to chosen opposing character lore when questing', function () {
                const { context } = contextRef;

                const abu = context.abuIllusoryPachyderm;
                const opposingChar = context.cheshireCatInexplicable;
                const loreValue = opposingChar.getQuestValue();
                const initialLore = context.player1.lore;

                context.player1.clickCard(abu);
                context.player1.clickPrompt('Quest');
                context.player1.clickCard(opposingChar);

                expect(context.player1.lore).toBe(initialLore + loreValue + abu.getQuestValue());
            });
        });
    });
});
