describe('Pepa Madrigal Calm Before The Storm', function () {
    integration(function (contextRef) {
        describe('[Stormy Weather] - deals 1 damage to each other friendly character on play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['pepa madrigal_calm before the storm'],
                        character: ['elsa_snow queen', 'doc_bold knight'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should deal 1 damage to each other friendly character when played', function () {
                const { context } = contextRef;

                expect(context.elsaSnowQueen.damage).toBe(0);
                expect(context.docBoldKnight.damage).toBe(0);

                context.player1.clickCard(context.pepaMadrigalCalmBeforeTheStorm);
                context.player1.clickPrompt('Play Pepa Madrigal');

                // Each other friendly character takes 1 damage
                expect(context.elsaSnowQueen.damage).toBe(1);
                expect(context.docBoldKnight.damage).toBe(1);
                // Pepa herself is unaffected
                expect(context.pepaMadrigalCalmBeforeTheStorm.damage).toBe(0);
            });
        });

        describe('[Silver Lining] - draws a card when removing damage from a friendly character', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'pepa madrigal_calm before the storm',
                            { card: 'doc_bold knight', damage: 2 }
                        ],
                        hand: ['pluto_rescue dog'],
                        deck: ['pete_games referee', 'elsa_snow queen'],
                        inkwell: 10
                    },
                    player2: {}
                });
            });

            it('should draw a card when healing a friendly character', function () {
                const { context } = contextRef;

                const handSizeBefore = context.player1.hand.length;

                // Play Pluto to remove damage from Doc
                context.player1.clickCard(context.plutoRescueDog);
                context.player1.clickPrompt('Play Pluto');

                context.player1.setDistributeHealingPromptState(new Map([
                    [context.docBoldKnight, 1]
                ]));

                // Silver Lining: drew 1 card; net: -1 (played Pluto) +1 (Pluto card trigger???) +1 (Silver Lining draw)
                // Actually Pluto is played from hand (-1), then Silver Lining draws (+1)
                expect(context.player1.hand.length).toBe(handSizeBefore - 1 + 1);
            });
        });

        describe('[Silver Lining] - once per turn limit', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'pepa madrigal_calm before the storm',
                            { card: 'doc_bold knight', damage: 2 },
                            { card: 'elsa_snow queen', damage: 2 }
                        ],
                        hand: ['pluto_rescue dog'],
                        deck: ['pete_games referee', 'stitch_rock star'],
                        inkwell: 10
                    },
                    player2: {}
                });
            });

            it('should only draw once per turn even if multiple heals occur', function () {
                const { context } = contextRef;

                const handSizeBefore = context.player1.hand.length;

                context.player1.clickCard(context.plutoRescueDog);
                context.player1.clickPrompt('Play Pluto');

                // Remove damage from both Doc and Elsa in one distribution
                context.player1.setDistributeHealingPromptState(new Map([
                    [context.docBoldKnight, 1],
                    [context.elsaSnowQueen, 1]
                ]));

                // Silver Lining fires once per round — only 1 draw total
                // hand: -1 (Pluto played) + 1 (Silver Lining) = net 0
                expect(context.player1.hand.length).toBe(handSizeBefore - 1 + 1);
            });
        });
    });
});
