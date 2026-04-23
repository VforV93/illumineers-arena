describe('Minnie Mouse Practical Traveler', function () {
    integration(function (contextRef) {
        // =====================================================================
        // [Discerning Eye] — whenever this character quests, if you played
        // another character this turn, gain 1 lore.
        // Minnie stats: S:1, W:1, L:1, cost:1
        // =====================================================================

        describe('[Discerning Eye] - gains 1 lore when questing after playing another character this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['minnie mouse_practical traveler'],
                        hand: ['basil_practiced detective'],
                        inkwell: 5,
                        lore: 0
                    },
                    player2: {}
                });
            });

            it('should gain 1 extra lore (total 2) when questing after playing another character this turn', function () {
                const { context } = contextRef;

                // Play Basil to satisfy "played another character this turn"
                context.player1.clickCard(context.basilPracticedDetective);
                context.player1.clickPrompt('Play Basil');

                // Quest with Minnie — base L:1 + 1 from [Discerning Eye] = 2 total lore
                context.player1.clickCard(context.minnieMousePracticalTraveler);
                context.player1.clickPrompt('Quest');

                expect(context.player1.lore).toBe(2);
            });
        });

        describe('[Discerning Eye] - does NOT gain extra lore if no other character was played this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['minnie mouse_practical traveler'],
                        inkwell: 5,
                        lore: 0
                    },
                    player2: {}
                });
            });

            it('should gain only base quest lore (1) when no other character was played this turn', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.minnieMousePracticalTraveler);
                context.player1.clickPrompt('Quest');

                // Only base L:1 from Minnie's quest value — no bonus
                expect(context.player1.lore).toBe(1);
            });
        });

        describe('[Discerning Eye] - Minnie herself does not count as "another character"', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['minnie mouse_practical traveler'],
                        inkwell: 5,
                        lore: 0
                    },
                    player2: {}
                });
            });

            it('should not trigger [Discerning Eye] when Minnie is the only character played this turn', function () {
                const { context } = contextRef;

                // Play Minnie from hand
                context.player1.clickCard(context.minnieMousePracticalTraveler);
                context.player1.clickPrompt('Play Minnie Mouse');

                expect(context.minnieMousePracticalTraveler).toBeInZone('character');

                // Minnie is not dry the turn she is played — she cannot quest immediately.
                // Advance a turn so she dries out.
                context.player1.passAction();
                context.player2.passAction();

                // Now on player1's next turn Minnie is dry, but no other character was played this turn
                context.player1.clickCard(context.minnieMousePracticalTraveler);
                context.player1.clickPrompt('Quest');

                // Only base lore — Minnie does not count herself as "another character played"
                expect(context.player1.lore).toBe(1);
            });
        });
    });
});
