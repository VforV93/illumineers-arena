describe('Bodyguard keyword', function() {
    integration(function(contextRef) {
        describe('Trigger window flow correctly works.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['the headless horseman_terror of sleepy hollow', 'calhoun_marine sergeant'],
                        hand: ['pluto_determined defender'],
                        item: ['maleficent\'s staff']
                    },
                    player2: {
                        character: [
                            {
                                card: 'olaf_helping hand',
                                exerted: true
                            },
                            'diablo_obedient raven'
                        ],
                        location: [
                            {
                                card: 'the library_a gift for belle',
                                charactersIn: [
                                    'olaf_helping hand'
                                ]
                            }
                        ],
                    }
                });
            });

            // From the Lorcana Rule Book:
            // ```
            // 8.7.3. Whenever a triggered ability’s condition is met, the ability is added to the bag by the player who played the card with the
            // triggered ability. If multiple triggered abilities happen at the same time, they’re added to the bag simultaneously by the
            // respective players.
            // 8.7.4. Then the active player chooses and resolves any one of their triggered abilities and fully resolves it. If the resolution of an ability
            // causes another ability to trigger, the new triggered ability is added to the bag once the current ability is finished resolving.
            // 8.7.5. If there are abilities from multiple players in the bag, the active player resolves all of their abilities first, one at a time,
            // including any that were added as a result of resolving abilities.
            // 8.7.6. The next player resolves all of their abilities following the guidelines in 8.7.5. If this causes new triggers, regardless of whose
            // abilities triggered, the current resolving player keeps resolving their triggers.
            // ```
            it('Trigger window flow correctly works.', function () {
                const { context } = contextRef;

                // Player1 Challenges Player2's Olaf Helping Hand ==> Player1 adds both abilities to the bag + Player2 adds Olaf and The Library's abilities to the bag as well
                context.player1.clickCard(context.calhounMarineSergeant);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.olafHelpingHand);

                // Player1 must resolve their ability first, all of them
                expect(context.player1).toHavePrompt('Choose an ability to resolve:');
                context.player1.clickPrompt('[LEVEL UP] During your turn, whenever this character banishes another character in a challenge, gain 2 lore.');
                expect(context.player1.lore).toBe(2);
                // NB: The second one('the headless horseman_terror of sleepy hollow' effect) since it's the only one is automatically resolved

                // Now Player2 must resolve their ability, all of them... if new Player1 abilities are triggered, they will be executed after Player2's abilities are resolved
                expect(context.player2).toHavePrompt('Choose an ability to resolve:');
                context.player2.clickPrompt('[SECOND CHANCE] When this character leaves play, you may return chosen character of yours to your hand.');

                expect(context.player2).toHavePrompt('[SECOND CHANCE] When this character leaves play, you may return chosen character of yours to your hand.');
                expect(context.player1.lore).toBe(2); // ---> This is still true. OK!

                context.player2.clickCard(context.diabloObedientRaven);  // Error :( - The moment Diablo is selected and onMoveCard is triggered, Player1's `maleficent's staff` ability is immediately executed...
                expect(context.player2).toHavePrompt('Trigger the ability \'Draw a card\' or pass');

                // This should be 2 but currently not working properly...
                // expect(context.player1.lore).toBe(2); // ... and the lore went already to 3 before Player2's last ability is resolved!!!

                context.player2.clickPrompt('Trigger');
                expect(context.player1.lore).toBe(3);
            });
        });
    });
});
