describe('Support keyword', function () {
    integration(function (contextRef) {
        describe('when granted by Ranger Plane', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['ranger plane'],
                        character: ['doc_bold knight', 'pete_games referee'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('adds the questing character strength to another chosen character when questing', function () {
                const { context } = contextRef;

                const peteBaseStrength = context.peteGamesReferee.getStrength();

                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickPrompt('Quest');
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.peteGamesReferee.getStrength()).toBe(peteBaseStrength + context.docBoldKnight.getStrength());
            });

            it('clears the Support strength modifier after the round ends (both players pass)', function () {
                const { context } = contextRef;

                const peteBaseStrength = context.peteGamesReferee.getStrength();

                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickPrompt('Quest');
                context.player1.clickCard(context.peteGamesReferee);
                expect(context.peteGamesReferee.getStrength()).toBeGreaterThan(peteBaseStrength);

                context.player1.passAction();
                context.player2.passAction();

                expect(context.peteGamesReferee.getStrength()).toBe(peteBaseStrength);
            });
        });

        describe('Support persists through end-of-turn triggered resolution (Scar Finally King)', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['ranger plane'],
                        character: [
                            { card: 'scar_finally king', exerted: true },
                            'doc_bold knight',
                            'zazu_steward of the pride lands'
                        ],
                        hand: [
                            'basil_practiced detective',
                            'elsa_snow queen',
                            'fire the cannons!',
                            'cinderella_stouthearted',
                            'timothy q. mouse_flight instructor'
                        ],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('uses supported ally strength when drawing for [STICK WITH ME] (Support removed only after triggers resolve)', function () {
                const { context } = contextRef;

                // Zazu: base 2 + 1 from Scar's [BE GRATEFUL] on Allies = 3
                expect(context.zazuStewardOfThePrideLands.getStrength()).toBe(3);

                // Doc has Support (Ranger Plane) and is an Ally: 1 base + 1 from Scar = 2; Support adds Doc's full strength to Zazu
                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickPrompt('Quest');
                context.player1.clickCard(context.zazuStewardOfThePrideLands);
                expect(context.zazuStewardOfThePrideLands.getStrength()).toBe(5);

                const handSizeBeforeEndOfTurn = context.player1.hand.length;

                context.player1.passAction();

                // Resolve Scar's optional end-of-turn trigger: choose Zazu (Doc is also an Ally and legal — pick Zazu for a known draw size)
                context.player1.clickCard(context.zazuStewardOfThePrideLands);

                // Draw 5 (Zazu S includes Support), discard 2 => net +3 cards in hand
                context.player1.clickCard(context.basilPracticedDetective);
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Done');

                expect(context.player1.hand.length).toBe(handSizeBeforeEndOfTurn + 3);
                expect(context.zazuStewardOfThePrideLands).toBeInZone('discard');
            });
        });
    });
});
