describe('Recovered Page', function() {
    integration(function(contextRef) {
        describe('Recovered Page\'s ability [WHAT IS TO COME] When you play this item, look at top 4 cards and may take 1 character to hand', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['recovered page'],
                        deck: [
                            'elsa_snow queen',   // character
                            'inkrunner',          // item (not selectable)
                            'doc_bold knight',    // character
                            'stitch_carefree surfer', // character
                            'basil_practiced detective' // 5th card - not in top 4
                        ],
                        inkwell: 3
                    },
                    player2: {}
                });
            });

            it('should look at top 4 and allow taking 1 character to hand', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;
                const initialDeckSize = context.player1.deck.length;

                context.player1.clickCard(context.recoveredPage);
                context.player1.clickPrompt('Play Recovered Page');

                // Only characters from top 4 should be selectable (not inkrunner - it's an item)
                expect(context.player1).toHaveExactDisplayPromptCards({
                    selectable: [context.elsaSnowQueen, context.docBoldKnight, context.stitchCarefreeSurfer],
                    invalid: [context.inkrunner]
                });

                context.player1.clickCardInDisplayCardPrompt(context.elsaSnowQueen);
                context.player1.chooseCardOrder();

                // Elsa should be in hand
                expect(context.elsaSnowQueen).toBeInZone('hand');
                // Hand: -1 (played Recovered Page) + 1 (taken Elsa) = initialHandSize
                expect(context.player1.hand.length).toBe(initialHandSize);
            });

            it('should allow declining to take any card', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.recoveredPage);
                context.player1.clickPrompt('Play Recovered Page');

                // Decline selection - click "Take nothing"
                expect(context.player1).toHaveEnabledPromptButton('Take nothing');
                context.player1.clickPrompt('Take nothing');

                // Hand: -1 (played Recovered Page)
                expect(context.player1.hand.length).toBe(initialHandSize - 1);
            });
        });

        describe('Recovered Page\'s ability [WHISPERED POWER] Banish this item to put top card under a Boost character/location', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['recovered page'],
                        character: ['gaston_frightful bully'],  // has Boost keyword
                        deck: ['elsa_snow queen', 'doc_bold knight'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should banish itself and put top deck card under a Boost character', function () {
                const { context } = contextRef;

                const initialDeckSize = context.player1.deck.length;

                context.player1.clickCard(context.recoveredPage);
                expect(context.player1).toHaveEnabledPromptButton('[WHISPERED POWER] 1 <INK_COST>, Banish this item — Put the top card of your deck facedown under one of your characters or locations with Boost.');
                context.player1.clickPrompt('[WHISPERED POWER] 1 <INK_COST>, Banish this item — Put the top card of your deck facedown under one of your characters or locations with Boost.');

                expect(context.player1).toBeAbleToSelectExactly([context.gastonFrightfulBully]);
                context.player1.clickCard(context.gastonFrightfulBully);

                // Recovered Page should be banished
                expect(context.recoveredPage).toBeInZone('discard');
                // Gaston should now have a card under him
                expect(context.gastonFrightfulBully.hasCardUnder()).toBeTrue();
                expect(context.player1.deck.length).toBe(initialDeckSize - 1);
            });
        });
    });
});
