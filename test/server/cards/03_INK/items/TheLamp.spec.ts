describe('The Lamp', function () {
    integration(function (contextRef) {
        describe('[GOOD OR EVIL] Banish this item — If Jafar in play draw 2; if Genie in play return chosen character cost ≤4', function () {
            describe('when only Jafar is in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            item: ['the lamp'],
                            character: ['jafar_tyrannical hypnotist'],
                            deck: ['elsa_snow queen', 'doc_bold knight'],
                        },
                        player2: {}
                    });
                });

                it('should draw 2 cards when Jafar is in play', function () {
                    const { context } = contextRef;

                    const initialHandSize = context.player1.hand.length;

                    context.player1.clickCard(context.theLamp);
                    context.player1.clickPrompt('[GOOD OR EVIL] Banish this item — If you have a character named Jafar in play, draw 2 cards. If you have a character named Genie in play, return chosen character with cost 4 or less to their player\'s hand.');

                    expect(context.theLamp).toBeInZone('discard');
                    expect(context.player1.hand.length).toBe(initialHandSize + 2);
                });
            });

            describe('when only Genie is in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            item: ['the lamp'],
                            character: ['genie_on the job'],
                        },
                        player2: {
                            // elsa cost:3 ≤4 is targetable; yzma cost:6 >4 is not
                            character: ['elsa_snow queen', 'yzma_scary beyond all reason']
                        }
                    });
                });

                it('should return chosen character with cost 4 or less to their player\'s hand', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.theLamp);
                    context.player1.clickPrompt('[GOOD OR EVIL] Banish this item — If you have a character named Jafar in play, draw 2 cards. If you have a character named Genie in play, return chosen character with cost 4 or less to their player\'s hand.');

                    // Only elsa (cost:3) is targetable; yzma (cost:6) is excluded
                    expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen]);
                    context.player1.clickCard(context.elsaSnowQueen);

                    expect(context.theLamp).toBeInZone('discard');
                    expect(context.elsaSnowQueen).toBeInZone('hand');
                    expect(context.yzmaScaryBeyondAllReason).toBeInZone('character');
                });
            });

            describe('when both Jafar and Genie are in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            item: ['the lamp'],
                            character: ['jafar_tyrannical hypnotist', 'genie_on the job'],
                            deck: ['doc_bold knight', 'elsa_snow queen'],
                        },
                        player2: {
                            character: ['pete_born to cheat']  // cost:2 ≤4
                        }
                    });
                });

                it('should draw 2 cards and return chosen character with cost 4 or less', function () {
                    const { context } = contextRef;

                    const initialHandSize = context.player1.hand.length;

                    context.player1.clickCard(context.theLamp);
                    context.player1.clickPrompt('[GOOD OR EVIL] Banish this item — If you have a character named Jafar in play, draw 2 cards. If you have a character named Genie in play, return chosen character with cost 4 or less to their player\'s hand.');

                    // Draw 2 happens automatically; then Genie selection prompt
                    context.player1.clickCard(context.peteBornToCheat);

                    expect(context.theLamp).toBeInZone('discard');
                    expect(context.player1.hand.length).toBe(initialHandSize + 2);
                    expect(context.peteBornToCheat).toBeInZone('hand');
                });
            });

            describe('when neither Jafar nor Genie is in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            item: ['the lamp'],
                        },
                        player2: {}
                    });
                });

                it('should only banish itself with no other effects', function () {
                    const { context } = contextRef;

                    const initialHandSize = context.player1.hand.length;

                    context.player1.clickCard(context.theLamp);
                    context.player1.clickPrompt('[GOOD OR EVIL] Banish this item — If you have a character named Jafar in play, draw 2 cards. If you have a character named Genie in play, return chosen character with cost 4 or less to their player\'s hand.');

                    expect(context.theLamp).toBeInZone('discard');
                    expect(context.player1.hand.length).toBe(initialHandSize);
                });
            });
        });
    });
});
