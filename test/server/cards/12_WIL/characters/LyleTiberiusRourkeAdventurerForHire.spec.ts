describe('Lyle Tiberius Rourke Adventurer for Hire', function () {
    integration(function (contextRef) {
        // =====================================================================
        // [Eye for Value] — draw then discard when played (optional)
        // =====================================================================
        describe('[Eye for Value] - draw a card then discard a card when played', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['lyle tiberius rourke_adventurer for hire', 'elsa_snow queen'],
                        deck: ['doc_bold knight', 'pete_games referee'],
                        inkwell: 2
                    },
                    player2: {}
                });
            });

            it('should draw 1 card and then discard 1 card when ability is triggered', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.lyleTiberiusRourkeAdventurerForHire);
                context.player1.clickPrompt('Play Lyle Tiberius Rourke');

                // [Eye for Value] optional: Trigger or Pass
                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Trigger');

                // Drew 1 card. Now need to discard 1 card.
                // Hand = initialHandSize - 1 (played) + 1 (drew) = initialHandSize. Then discard 1 = initialHandSize - 1.
                // Player chooses which card to discard by clicking it
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen).toBeInZone('discard');
                expect(context.player1.hand.length).toBe(initialHandSize - 1);
            });

            it('should not draw or discard when the optional is passed', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.lyleTiberiusRourkeAdventurerForHire);
                context.player1.clickPrompt('Play Lyle Tiberius Rourke');

                context.player1.clickPrompt('Pass');

                // Only Lyle removed from hand, no draw, no discard
                expect(context.player1.hand.length).toBe(initialHandSize - 1);
            });
        });

        // =====================================================================
        // [Dirty Tricks] — end of turn: opponent loses 1 lore if 2+ cards discarded this turn
        // IMPORTANT: do NOT use discard: [...] in setup
        // =====================================================================
        describe('[Dirty Tricks] - opponent loses 1 lore at end of turn when 2+ cards discarded', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['lyle tiberius rourke_adventurer for hire', 'lenny_toy binoculars', 'agustin madrigal_clumsy dad'],
                        inkwell: 5
                    },
                    player2: {
                        character: [{ card: 'pete_games referee', exerted: true }],
                        lore: 3
                    }
                });
            });

            it('should make the opponent lose 1 lore at end of turn after 2 cards are discarded', function () {
                const { context } = contextRef;

                // Challenge 1: lenny vs pete → lenny banished
                context.player1.clickCard(context.lennyToyBinoculars);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);
                expect(context.lennyToyBinoculars).toBeInZone('discard');

                // Challenge 2: agustin vs pete → agustin banished
                context.player1.clickCard(context.agustinMadrigalClumsyDad);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);
                expect(context.agustinMadrigalClumsyDad).toBeInZone('discard');

                // End player1's turn — [Dirty Tricks] fires
                context.player1.passAction();

                expect(context.player2.lore).toBe(2);
            });
        });

        describe('[Dirty Tricks] - does NOT fire when fewer than 2 cards discarded this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['lyle tiberius rourke_adventurer for hire'],
                        inkwell: 5
                    },
                    player2: {
                        lore: 3
                    }
                });
            });

            it('should not affect opponent lore when condition is not met', function () {
                const { context } = contextRef;

                context.player1.passAction();

                expect(context.player2.lore).toBe(3);
            });
        });
    });
});
