describe('Magica De Spell - Spiteful Sorceress', function() {
    integration(function(contextRef) {
        describe('Magica De Spell [MYSTICAL MANIPULATION] Whenever you put a card under one of your characters or locations, you may move 1 damage counter from chosen character to chosen opposing character.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'magica de spell_spiteful sorceress',
                            { card: 'zeus_missing his spark', damage: 2 }
                        ],
                        deck: ['elsa_snow queen'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should allow moving 1 damage from a character to an opposing character when a card is put under a character', function () {
                const { context } = contextRef;

                const initialZeusDamage = context.zeusMissingHisSpark.damage;
                const initialDocDamage = context.docBoldKnight.damage;

                // Use Boost to put a card under Zeus (triggers Magica's ability)
                context.player1.clickCard(context.zeusMissingHisSpark);
                context.player1.clickPrompt('[Boost] 2<INK_COST>');

                // Select a character with damage to move from
                expect(context.player1).toBeAbleToSelect(context.zeusMissingHisSpark);
                context.player1.setDistributeHealingPromptState(new Map([
                    [context.zeusMissingHisSpark, 1]
                ]));

                // Select opposing character to move damage to
                expect(context.player1).toBeAbleToSelect(context.docBoldKnight);
                context.player1.clickCard(context.docBoldKnight);

                // Zeus should have 1 less damage, Doc should have 1 more damage
                expect(context.zeusMissingHisSpark.damage).toBe(initialZeusDamage - 1);
                expect(context.docBoldKnight.damage).toBe(initialDocDamage + 1);
            });

            it('should allow declining the ability', function () {
                const { context } = contextRef;

                const initialZeusDamage = context.zeusMissingHisSpark.damage;
                const initialDocDamage = context.docBoldKnight.damage;

                // Use Boost to put a card under Zeus
                context.player1.clickCard(context.zeusMissingHisSpark);
                context.player1.clickPrompt('[Boost] 2<INK_COST>');

                context.player1.setDistributeHealingPromptState(new Map());

                // Damage should be unchanged
                expect(context.zeusMissingHisSpark.damage).toBe(initialZeusDamage);
                expect(context.docBoldKnight.damage).toBe(initialDocDamage);
            });
        });
    });
});
