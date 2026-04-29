describe('Bruno Madrigal Seeing the Future', function () {
    integration(function (contextRef) {
        describe('[Change the Outcome] - may look at top card of chosen player\'s deck', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['bruno madrigal_seeing the future'],
                        deck: ['elsa_snow queen', 'pete_games referee'],
                        inkwell: 6
                    },
                    player2: {
                        deck: ['doc_bold knight', 'basil_practiced detective']
                    }
                });
            });

            it('should put own top card to bottom of deck', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.brunoMadrigalSeeingTheFuture);
                context.player1.clickPrompt('Play Bruno Madrigal');

                // Optional trigger
                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Trigger');

                // Modal: Your deck or Opponent's deck
                expect(context.player1).toHaveEnabledPromptButtons(['Your deck', 'Opponent\'s deck']);
                context.player1.clickPrompt('Your deck');

                // Elsa is on top of player1's deck
                context.player1.clickPerCardButton('Put on bottom', context.elsaSnowQueen);

                expect(context.elsaSnowQueen).toBeInBottomOfDeck(context.player1, 2);
            });

            it('should keep own top card on top of deck', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.brunoMadrigalSeeingTheFuture);
                context.player1.clickPrompt('Play Bruno Madrigal');

                context.player1.clickPrompt('Trigger');
                context.player1.clickPrompt('Your deck');

                // Choose to keep on top
                context.player1.clickPerCardButton('Put on top', context.elsaSnowQueen);

                // Elsa stays on top (still in deck, at position 1)
                expect(context.elsaSnowQueen).toBeInZone('deck');
                expect(context.player1.deck[0]).toBe(context.elsaSnowQueen);
            });

            it('should put opponent\'s top card to bottom of their deck', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.brunoMadrigalSeeingTheFuture);
                context.player1.clickPrompt('Play Bruno Madrigal');

                context.player1.clickPrompt('Trigger');
                context.player1.clickPrompt('Opponent\'s deck');

                // Doc is on top of player2's deck
                context.player1.clickPerCardButton('Put on bottom', context.docBoldKnight);

                expect(context.docBoldKnight).toBeInBottomOfDeck(context.player2, 2);
            });

            it('should not look at deck when ability is passed', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.brunoMadrigalSeeingTheFuture);
                context.player1.clickPrompt('Play Bruno Madrigal');

                context.player1.clickPrompt('Pass');

                // Deck is unchanged
                expect(context.player1.deck[0]).toBe(context.elsaSnowQueen);
            });
        });
    });
});
