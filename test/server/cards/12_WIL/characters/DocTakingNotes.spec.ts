describe('Doc Taking Notes', function () {
    integration(function (contextRef) {
        describe('[Share Knowledge] - draws a card when another Seven Dwarfs character is in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['doc_taking notes'],
                        character: ['doc_bold knight'],
                        deck: ['pete_games referee', 'elsa_snow queen'],
                        inkwell: 4
                    },
                    player2: {}
                });
            });

            it('should draw a card when another Seven Dwarfs character is in play', function () {
                const { context } = contextRef;

                // doc_bold knight is a Seven_Dwarfs character
                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.docTakingNotes);
                context.player1.clickPrompt('Play Doc');

                // Hand: -1 (played Doc) +1 (drawn) = no net change
                expect(context.player1.hand.length).toBe(initialHandSize - 1 + 1);
                expect(context.docTakingNotes).toBeInZone('character');
            });
        });

        describe('[Share Knowledge] - draws a card when a Princess character is in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['doc_taking notes'],
                        character: ['jasmine_inspired researcher'],
                        deck: ['pete_games referee', 'elsa_snow queen'],
                        inkwell: 4
                    },
                    player2: {}
                });
            });

            it('should draw a card when a Princess character is in play', function () {
                const { context } = contextRef;

                // jasmine_inspired researcher has the Princess subtype
                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.docTakingNotes);
                context.player1.clickPrompt('Play Doc');

                // Hand: -1 (played Doc) +1 (drawn)
                expect(context.player1.hand.length).toBe(initialHandSize - 1 + 1);
                expect(context.docTakingNotes).toBeInZone('character');
            });
        });

        describe('[Share Knowledge] - does NOT draw when no Seven Dwarfs or Princess is in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['doc_taking notes'],
                        character: ['pete_games referee'],
                        deck: ['elsa_snow queen'],
                        inkwell: 4
                    },
                    player2: {}
                });
            });

            it('should NOT draw a card when no qualifying character is in play', function () {
                const { context } = contextRef;

                // pete_games referee is not Seven Dwarfs or Princess
                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.docTakingNotes);
                context.player1.clickPrompt('Play Doc');

                // Hand: -1 (played Doc), no draw
                expect(context.player1.hand.length).toBe(initialHandSize - 1);
                expect(context.docTakingNotes).toBeInZone('character');
            });
        });

        describe('[Share Knowledge] - does NOT draw when only Doc himself is in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['doc_taking notes'],
                        character: [],
                        deck: ['elsa_snow queen'],
                        inkwell: 4
                    },
                    player2: {}
                });
            });

            it('should NOT draw when Doc is the only Seven Dwarfs character (not "another")', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.docTakingNotes);
                context.player1.clickPrompt('Play Doc');

                // Doc is the only Seven Dwarfs in play — the condition requires "another"
                expect(context.player1.hand.length).toBe(initialHandSize - 1);
                expect(context.docTakingNotes).toBeInZone('character');
            });
        });
    });
});
