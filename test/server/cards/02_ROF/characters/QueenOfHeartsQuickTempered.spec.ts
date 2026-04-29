describe('Queen of Hearts Quick-Tempered', function () {
    integration(function (contextRef) {
        describe('[ROYAL RAGE] When you play this character, deal 1 damage to chosen damaged opposing character', function () {
            describe('when opponent has a damaged character', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['queen of hearts_quick-tempered'],
                            inkwell: 6
                        },
                        player2: {
                            character: [{ card: 'elsa_snow queen', damage: 2 }]
                        }
                    });
                });

                it('should deal 1 damage to the chosen damaged opposing character', function () {
                    const { context } = contextRef;

                    expect(context.elsaSnowQueen.damage).toBe(2);

                    context.player1.clickCard(context.queenOfHeartsQuicktempered);
                    context.player1.clickPrompt('Play Queen of Hearts');
                    context.player1.clickCard(context.elsaSnowQueen);

                    // 2 existing + 1 from Royal Rage = 3 damage (W:3 = banished)
                    expect(context.elsaSnowQueen).toBeInZone('discard');
                    expect(context.queenOfHeartsQuicktempered).toBeInZone('character');
                });
            });

            describe('when opponent has only undamaged characters', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['queen of hearts_quick-tempered'],
                            inkwell: 6
                        },
                        player2: {
                            character: ['elsa_snow queen']
                        }
                    });
                });

                it('should not target undamaged characters', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.queenOfHeartsQuicktempered);
                    context.player1.clickPrompt('Play Queen of Hearts');

                    // Elsa is undamaged — not selectable
                    expect(context.player1).not.toBeAbleToSelect(context.elsaSnowQueen);
                    // No valid targets, ability resolves with no effect
                    expect(context.queenOfHeartsQuicktempered).toBeInZone('character');
                });
            });

            describe('when own characters are damaged', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['queen of hearts_quick-tempered'],
                            character: [{ card: 'elsa_snow queen', damage: 1 }],
                            inkwell: 6
                        },
                        player2: {
                            character: [{ card: 'doc_bold knight', damage: 1 }]
                        }
                    });
                });

                it('should only target opposing damaged characters', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.queenOfHeartsQuicktempered);
                    context.player1.clickPrompt('Play Queen of Hearts');

                    // Only opposing damaged Doc should be selectable, not own damaged Elsa
                    expect(context.player1).toBeAbleToSelectExactly([context.docBoldKnight]);
                    expect(context.player1).not.toBeAbleToSelect(context.elsaSnowQueen);

                    context.player1.clickCard(context.docBoldKnight);
                    expect(context.docBoldKnight.damage).toBe(2);
                });
            });
        });
    });
});
