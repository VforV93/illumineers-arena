describe('Kakamora - Pirate Chief', function() {
    integration(function(contextRef) {
        describe('Kakamora Pirate Chief\'s ability [HEAD COCONUT] Whenever this character quests, you may draw a card, then choose and discard a card to deal 1 damage to chosen character or location. If you discarded a Pirate character card, deal 3 damage instead.', function() {
            // Sibling describes each use a single beforeEach: nested beforeEach + undo would skip the
            // inner setupTestAsync after the first snapshot (see IntegrationHelper startOfTestSnapshot guard).

            describe('when discarding a non-Pirate (1 damage)', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['kakamora_pirate chief'],
                            hand: ['basil_practiced detective'],
                            deck: ['elsa_snow queen', 'doc_bold knight']
                        },
                        player2: {
                            character: ['pluto_guard dog']
                        }
                    });
                });

                it('should allow questing, then trigger: discard a card from hand and deal damage to opposing character', function () {
                    const { context } = contextRef;

                    const kakamora = context.kakamoraPirateChief;
                    const pluto = context.plutoGuardDog;
                    const initialPlutoDamage = pluto.damage;
                    const handCountBefore = context.player1.hand.length;

                    context.player1.clickCard(kakamora);
                    context.player1.clickPrompt('Quest');

                    expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                    context.player1.clickPrompt('Trigger');

                    // Draw happens; then prompt to discard a card from hand (hand has initial cards + drawn)
                    context.player1.clickCard(context.basilPracticedDetective);

                    // Select opposing character to deal 1 damage to (non-Pirate discard = 1 damage)
                    context.player1.clickCard(pluto);

                    expect(context.basilPracticedDetective).toBeInZone('discard');
                    expect(context.player1.hand.length).toBe(handCountBefore - 1 + 1); // -1 discarded, +1 drawn
                    expect(pluto.damage).toBe(initialPlutoDamage + 1);
                });
            });

            describe('when a Pirate character is discarded', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['kakamora_pirate chief'],
                            hand: ['john silver_alien pirate'],
                            deck: ['elsa_snow queen', 'doc_bold knight']
                        },
                        player2: {
                            character: ['pluto_guard dog']
                        }
                    });
                });

                it('should deal 3 damage to chosen character or location', function () {
                    const { context } = contextRef;

                    const pluto = context.plutoGuardDog;
                    const initialPlutoDamage = pluto.damage;

                    context.player1.clickCard(context.kakamoraPirateChief);
                    context.player1.clickPrompt('Quest');
                    context.player1.clickPrompt('Trigger');

                    context.player1.clickCard(context.johnSilverAlienPirate);
                    context.player1.clickCard(pluto);

                    expect(context.johnSilverAlienPirate).toBeInZone('discard');
                    expect(pluto.damage).toBe(initialPlutoDamage + 3);
                });
            });
        });
    });
});
