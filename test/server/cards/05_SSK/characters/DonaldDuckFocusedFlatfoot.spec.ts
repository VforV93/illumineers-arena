describe('Donald Duck Focused Flatfoot', function() {
    integration(function(contextRef) {
        describe('Donald Duck Focused Flatfoot\'s ability, [BAFFLING MYSTERY] When you play this character, you may put the top card of your deck into your inkwell facedown and exerted.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['donald duck_focused flatfoot'],
                        deck: ['captain hook_forceful duelist', 'doc_bold knight', 'pete_games referee']
                    },
                    player2: {
                        hand: ['fire the cannons!']
                    }
                });
            });

            it('should put the top card of deck into inkwell when played', function () {
                const { context } = contextRef;

                const initialInkwell = context.player1.inkwell.length;

                context.player1.clickCard(context.donaldDuckFocusedFlatfoot);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Donald Duck',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Donald Duck');

                // The optional trigger should appear
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Trigger',
                    'Pass'
                ]);
                context.player1.clickPrompt('Trigger');

                // Verify the top card was inked
                expect(context.player1.inkwell.length).toBe(initialInkwell + 1);
                expect(context.captainHookForcefulDuelist).toBeInZone('inkwell');
                expect(context.captainHookForcefulDuelist.exerted).toBe(true);
                expect(context.donaldDuckFocusedFlatfoot).toBeInZone('character');
            });

            it('should allow declining the optional ability', function () {
                const { context } = contextRef;

                const initialInkwell = context.player1.inkwell.length;
                const initialDeckCount = context.player1.deck.length;

                context.player1.clickCard(context.donaldDuckFocusedFlatfoot);
                context.player1.clickPrompt('Play Donald Duck');

                // The optional trigger should appear
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Trigger',
                    'Pass'
                ]);
                context.player1.clickPrompt('Pass');

                // Verify the inkwell didn't change
                expect(context.player1.inkwell.length).toBe(initialInkwell);
                expect(context.player1.deck.length).toBe(initialDeckCount);
                expect(context.captainHookForcefulDuelist).toBeInZone('deck');
                expect(context.donaldDuckFocusedFlatfoot).toBeInZone('character');
            });
        });

        describe('when deck is empty', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['donald duck_focused flatfoot'],
                        deck: []
                    },
                    player2: {
                        hand: ['fire the cannons!']
                    }
                });
            });

            it('should still play the character without error', function () {
                const { context } = contextRef;

                const initialInkwell = context.player1.inkwell.length;

                context.player1.clickCard(context.donaldDuckFocusedFlatfoot);
                context.player1.clickPrompt('Play Donald Duck');

                // Since there's no card to ink, the ability should not trigger
                expect(context.donaldDuckFocusedFlatfoot).toBeInZone('character');
                expect(context.player1.inkwell.length).toBe(initialInkwell);
            });
        });
    });
});
