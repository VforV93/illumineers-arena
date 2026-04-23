describe('Vincenzo Santorini On The Run', function () {
    integration(function (contextRef) {
        // =====================================================================
        // [Neutralize] — opposing items can't ready at start of their player's turn
        // =====================================================================
        describe('[Neutralize] - opposing items don\'t ready at start of their player\'s turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['vincenzo santorini_on the run'],
                        inkwell: 5
                    },
                    player2: {
                        item: [{ card: 'lantern', exerted: true }]
                    }
                });
            });

            it('should prevent opposing exerted items from readying at the start of their turn', function () {
                const { context } = contextRef;

                // Lantern starts exerted on player2's side
                expect(context.lantern.exerted).toBeTrue();

                // Advance through a full turn cycle — player2's ready step fires
                context.player1.passAction();
                context.player2.passAction();

                // Player1's turn starts. Now advance to player2's next turn start.
                context.player1.passAction();
                context.player2.passAction();

                // Lantern should still be exerted — Neutralize prevented it from readying
                expect(context.lantern.exerted).toBeTrue();
            });
        });

        describe('[Neutralize] - own items still ready normally', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['vincenzo santorini_on the run'],
                        item: [{ card: 'lantern', exerted: true }],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should allow player1\'s own items to ready normally at start of turn', function () {
                const { context } = contextRef;

                expect(context.lantern.exerted).toBeTrue();

                // Pass both players' actions to complete the turn and start player1's next turn
                context.player1.passAction();
                context.player2.passAction();

                // Player1's Lantern should be ready (Neutralize only affects opposing items)
                expect(context.lantern.exerted).toBeFalse();
            });
        });

        describe('[Neutralize] - opposing items ready normally after Vincenzo leaves play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        // Vincenzo: W:2 — banished by Fire the Cannons! (2 damage)
                        character: ['vincenzo santorini_on the run'],
                        inkwell: 0
                    },
                    player2: {
                        // Fire the Cannons! deals 2 damage — enough to banish Vincenzo (W:2)
                        hand: ['fire the cannons!'],
                        item: [{ card: 'lantern', exerted: true }],
                        inkwell: 3
                    }
                });
            });

            it('should allow opposing items to ready once Vincenzo is banished', function () {
                const { context } = contextRef;

                // Lantern starts exerted, Vincenzo in play → Neutralize active
                expect(context.lantern.exerted).toBeTrue();

                context.player1.passAction();

                // Player2 banishes Vincenzo with Fire the Cannons! (2 damage >= W:2)
                context.player2.clickCard(context.fireTheCannons);
                context.player2.clickPrompt('Play Fire the Cannons!');
                context.player2.clickCard(context.vincenzoSantoriniOnTheRun);

                expect(context.vincenzoSantoriniOnTheRun).toBeInZone('discard');

                // Complete turn cycle — player2's next ready step should now ready Lantern
                context.player2.passAction();
                context.player1.passAction();
                context.player2.passAction();

                // Lantern should now be ready since Neutralize is gone
                expect(context.lantern.exerted).toBeFalse();
            });
        });

        describe('[Evasive] - can only be challenged by characters with Evasive', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'vincenzo santorini_on the run', exerted: true }],
                        inkwell: 0
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should not allow a non-Evasive character to challenge Vincenzo', function () {
                const { context } = contextRef;

                context.player1.passAction();

                context.player2.clickCard(context.peteGamesReferee);

                // Pete has no Evasive — Challenge button should not appear (Vincenzo is Evasive)
                expect(context.player2).not.toHaveEnabledPromptButton('Challenge');
            });
        });
    });
});
