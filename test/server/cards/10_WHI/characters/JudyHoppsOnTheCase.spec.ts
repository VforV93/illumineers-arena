describe('Judy Hopps - On the Case', function() {
    integration(function(contextRef) {
        describe('[HIDDEN CLUES] when another Detective is in play', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['judy hopps_on the case'],
                        character: ['basil_practiced detective'],
                        item: ['lantern'],
                        inkwell: 3
                    },
                    player2: {
                        item: ['inkrunner'],
                        inkwell: 2
                    }
                });
            });

            it('should allow inking a chosen item', function () {
                const { context } = contextRef;
                const player1InkwellBefore = context.player1.inkwell.length;
                const player2InkwellBefore = context.player2.inkwell.length;

                context.player1.clickCard(context.judyHoppsOnTheCase);
                context.player1.clickPrompt('Play Judy Hopps');

                expect(context.player1).toHaveEnabledPromptButtons(['Choose nothing']);

                expect(context.player1).toBeAbleToSelectExactly([context.lantern, context.inkrunner]);
                context.player1.clickCard(context.inkrunner);

                expect(context.inkrunner).toBeInZone('inkwell');
                expect(context.inkrunner.exerted).toBeTrue();
                expect(context.player2.inkwell.length).toBe(player2InkwellBefore + 1);
                expect(context.player1.inkwell.length).toBe(player1InkwellBefore);
                expect(context.lantern).toBeInZone('item');
            });
        });

        describe('[HIDDEN CLUES] without another Detective in play', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['judy hopps_on the case'],
                        character: ['doc_bold knight'],
                        item: ['lantern'],
                        inkwell: 3
                    },
                    player2: {
                        item: ['inkrunner'],
                        inkwell: 2
                    }
                });
            });

            it('should not trigger the optional ability', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.judyHoppsOnTheCase);
                context.player1.clickPrompt('Play Judy Hopps');

                expect(context.player1).not.toHaveEnabledPromptButtons(['Choose nothing']);
                expect(context.lantern).toBeInZone('item');
                expect(context.inkrunner).toBeInZone('item');
            });
        });
    });
});
