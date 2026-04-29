describe('Syndrome Out For Revenge', function () {
    integration(function (contextRef) {
        describe('[Got Me Monologuing!] - returns Robot from discard and plays one for free', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        // syndrome: S=4, W=6 (Shift 4)
                        character: ['syndrome_out for revenge'],
                        // omnidroid v.8: Robot, cost=1 (≤8) — valid target
                        discard: ['omnidroid_v.8'],
                        hand: [],
                        inkwell: 5
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should return a Robot from discard to hand when questing', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.syndromeOutForRevenge);
                context.player1.clickPrompt('Quest');

                // Choose omnidroid v.8 from discard to return to hand
                context.player1.clickCard(context.omnidroidV8);

                expect(context.omnidroidV8).toBeInZone('hand');
            });

            it('should allow playing a Robot from hand for free after returning it', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.syndromeOutForRevenge);
                context.player1.clickPrompt('Quest');

                context.player1.clickCard(context.omnidroidV8);

                // selectCard prompt — pick omnidroid v.8 to play for free.
                // omnidroid v.8 has no Shift, so the play resolves directly (no play-type modal).
                context.player1.clickCard(context.omnidroidV8);

                expect(context.omnidroidV8).toBeInZone('character');
                // No ink spent (free play)
                expect(context.player1.exertedInkCount).toBe(0);
            });

            it('should pass the optional play without placing Robot in play', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.syndromeOutForRevenge);
                context.player1.clickPrompt('Quest');

                context.player1.clickCard(context.omnidroidV8);

                // Skip the optional play via inline Choose nothing (canChooseNoCards).
                context.player1.clickPrompt('Choose nothing');

                expect(context.omnidroidV8).toBeInZone('hand');
            });
        });

        describe('[Got Me Monologuing!] - no return when no Robot in discard', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['syndrome_out for revenge'],
                        discard: ['elsa_snow queen'],  // not a Robot
                        inkwell: 5
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should not return any card when no Robot is in discard', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.syndromeOutForRevenge);
                context.player1.clickPrompt('Quest');

                // No prompt for discard target — Elsa is not a Robot
                // Just check Elsa stays in discard
                expect(context.elsaSnowQueen).toBeInZone('discard');
            });
        });
    });
});
