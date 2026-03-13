describe('Webby Vanderquack - Knowledge Seeker', function() {
    integration(function(contextRef) {
        describe('Webby Vanderquack [I\'VE READ ABOUT THIS] While you have a character or location in play with a card under them, this character gets +1 lore.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'webby vanderquack_knowledge seeker',
                            'zeus_missing his spark'
                        ],
                        deck: ['elsa_snow queen'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should gain +1 lore when a friendly character has a card under them', function () {
                const { context } = contextRef;

                const webbyBaseLore = context.webbyVanderquackKnowledgeSeeker.getQuestValue();

                // Initially no card under Zeus - Webby should have base lore
                expect(context.zeusMissingHisSpark.hasCardUnder()).toBeFalse();
                expect(context.webbyVanderquackKnowledgeSeeker.getQuestValue()).toBe(webbyBaseLore);

                // Use Boost to put a card under Zeus
                context.player1.clickCard(context.zeusMissingHisSpark);
                context.player1.clickPrompt('[Boost] 2<INK_COST>');

                expect(context.zeusMissingHisSpark.hasCardUnder()).toBeTrue();

                // Webby should now have +1 lore
                expect(context.webbyVanderquackKnowledgeSeeker.getQuestValue()).toBe(webbyBaseLore + 1);
            });

            it('should not get +1 lore when no friendly card has a card under them', function () {
                const { context } = contextRef;

                const webbyBaseLore = context.webbyVanderquackKnowledgeSeeker.getQuestValue();

                // No card under anyone - Webby should have base lore
                expect(context.zeusMissingHisSpark.hasCardUnder()).toBeFalse();
                expect(context.webbyVanderquackKnowledgeSeeker.getQuestValue()).toBe(webbyBaseLore);
            });
        });
    });
});
