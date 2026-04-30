describe('Amethyst Chromicon', function () {
    integration(function (contextRef) {
        describe('[AMETHYST LIGHT] <EXERT> — Each player may draw a card.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['amethyst chromicon'],
                        deck: ['elsa_snow queen', 'flounder_voice of reason'],
                        inkwell: 5
                    },
                    player2: {
                        deck: ['doc_bold knight', 'basil_practiced detective']
                    }
                });
            });

            it('should allow both players to draw a card', function () {
                const { context } = contextRef;

                const p1HandBefore = context.player1.hand.length;
                const p2HandBefore = context.player2.hand.length;

                context.player1.clickCard(context.amethystChromicon);
                context.player1.clickPrompt('[AMETHYST LIGHT] <EXERT> — Each player may draw a card.');

                context.player1.clickPrompt('You Draw');
                context.player1.clickPrompt('Trigger');   // player1 draws
                context.player1.clickPrompt('Opponent Draw');
                context.player2.clickPrompt('Trigger');   // player2 draws

                expect(context.player1.hand.length).toBe(p1HandBefore + 1);
                expect(context.player2.hand.length).toBe(p2HandBefore + 1);
                expect(context.amethystChromicon.exerted).toBe(true);
            });

            it('should allow both players to pass on drawing', function () {
                const { context } = contextRef;

                const p1HandBefore = context.player1.hand.length;
                const p2HandBefore = context.player2.hand.length;

                context.player1.clickCard(context.amethystChromicon);
                context.player1.clickPrompt('[AMETHYST LIGHT] <EXERT> — Each player may draw a card.');

                context.player1.clickPrompt('You Draw');
                context.player1.clickPrompt('Pass');       // player1 passes
                context.player1.clickPrompt('Opponent Draw');
                context.player2.clickPrompt('Pass');       // player2 passes

                expect(context.player1.hand.length).toBe(p1HandBefore);
                expect(context.player2.hand.length).toBe(p2HandBefore);
            });
        });
    });
});
