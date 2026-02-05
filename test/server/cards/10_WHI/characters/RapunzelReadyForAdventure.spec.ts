describe('Rapunzel - Ready for Adventure', function() {
    integration(function(contextRef) {
        describe('[ACT OF KINDNESS] Whenever one of your characters is chosen for Support, until the start of your next turn, the next time they would be dealt damage they take no damage instead', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'rapunzel_ready for adventure',
                            'basil_practiced detective',
                            { card: 'doc_bold knight', exerted: true }
                        ]
                    },
                    player2: {
                        character: ['pluto_guard dog', 'mulan_imperial soldier']
                    }
                });
            });

            it('should prevent damage on first challenge and allow damage on second challenge when exerted character received support from Rapunzel and Basil', function () {
                // Rapunzel gives support; Basil passes on support = 1 ACT OF KINDNESS = 1 damage prevention.
                // First challenge (Pluto 1 str): prevent 1, Doc takes 0. Second challenge (Mulan 4 str): Doc takes 4, banished.
                const { context } = contextRef;

                const exertedCharacter = context.docBoldKnight;
                expect(exertedCharacter.exerted).toBe(true);
                expect(exertedCharacter.damage).toBe(0);

                // Rapunzel quests and gives support to the exerted character (1 ACT OF KINDNESS)
                context.player1.clickCard(context.rapunzelReadyForAdventure);
                context.player1.clickPrompt('Quest');
                context.player1.clickCard(exertedCharacter);

                // Basil quests but passes on support - only 1 prevention for first challenge
                context.player1.clickCard(context.basilPracticedDetective);
                context.player1.clickPrompt('Quest');
                context.player1.clickPrompt('Choose nothing');

                // Player 1 passes the turn
                context.player1.passAction();

                // First challenge (Pluto 1 str) - ACT OF KINDNESS prevents 1 damage, Doc takes 0
                context.player2.clickCard(context.plutoGuardDog);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(exertedCharacter);

                // Resolve trigger window
                const actOfKindnessText = '[ACT OF KINDNESS] The next time this character would be dealt damage, they take no damage instead.';
                while (context.player1.currentPrompt()?.buttons?.some((b) => b.text?.includes('ACT OF KINDNESS'))) {
                    context.player1.clickPrompt(actOfKindnessText);
                }
                expect(exertedCharacter.damage).toBe(0);
                expect(context.plutoGuardDog.damage).toBe(1);

                // Second challenge (Mulan 4 str) - no more preventions, Doc takes 4 damage and is banished
                context.player2.clickCard(context.mulanImperialSoldier);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(exertedCharacter);

                expect(exertedCharacter).toBeInZone('discard');
                expect(context.mulanImperialSoldier.damage).toBe(1);
            });

            it('should prevent damage on first two challenges when exerted character received support from both Rapunzel and Basil', function () {
                // Both Rapunzel and Basil give support = 2 ACT OF KINDNESS = 2 damage preventions.
                // First challenge (Pluto 1 str): prevent 1, Doc takes 0. Second challenge (Mulan 4 str): prevent 1, 3 get through, Doc banished.
                const { context } = contextRef;

                const exertedCharacter = context.docBoldKnight;

                // Rapunzel and Basil both give support to the exerted character
                context.player1.clickCard(context.rapunzelReadyForAdventure);
                context.player1.clickPrompt('Quest');
                context.player1.clickCard(exertedCharacter);

                context.player1.clickCard(context.basilPracticedDetective);
                context.player1.clickPrompt('Quest');
                context.player1.clickCard(exertedCharacter);

                context.player1.passAction();

                // First challenge - no damage
                context.player2.clickCard(context.plutoGuardDog);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(exertedCharacter);

                const actOfKindnessText = '[ACT OF KINDNESS] The next time this character would be dealt damage, they take no damage instead.';
                while (context.player1.currentPrompt()?.buttons?.some((b) => b.text?.includes('ACT OF KINDNESS'))) {
                    context.player1.clickPrompt(actOfKindnessText);
                }
                expect(exertedCharacter.damage).toBe(0);
                expect(context.plutoGuardDog.damage).toBe(1);

                // Second challenge - Doc takes damage and is banished
                context.player2.clickCard(context.mulanImperialSoldier);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(exertedCharacter);

                while (context.player1.currentPrompt()?.buttons?.some((b) => b.text?.includes('ACT OF KINDNESS'))) {
                    context.player1.clickPrompt(actOfKindnessText);
                }
                expect(exertedCharacter).toBeInZone('discard');
                expect(context.mulanImperialSoldier.damage).toBe(1);
            });
        });
    });
});
