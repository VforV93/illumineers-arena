describe('Angela Night Warrior', function() {
    integration(function(contextRef) {
        describe('[SHADOW POWER] - when played, give chosen character Challenger +2 and Resist +2 until start of next turn', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['angela_night warrior'],
                        character: ['doc_bold knight'],
                        inkwell: 5
                    },
                    player2: {
                        character: [{ card: 'elsa_snow queen', exerted: true }]
                    }
                });
            });

            it('should give chosen character Challenger +2 and Resist +2', function () {
                const { context } = contextRef;

                const docBaseStrength = context.docBoldKnight.getStrength();

                context.player1.clickCard(context.angelaNightWarrior);
                context.player1.clickPrompt('Play Angela');

                // Choose Doc to receive the buff
                expect(context.player1).toBeAbleToSelectExactly([
                    context.angelaNightWarrior,
                    context.docBoldKnight,
                    context.elsaSnowQueen
                ]);
                context.player1.clickCard(context.docBoldKnight);

                // Doc should still have base strength (Challenger +2 only applies while challenging)
                expect(context.docBoldKnight.getStrength()).toBe(docBaseStrength);

                // Challenge Elsa to verify Challenger +2 applies
                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.elsaSnowQueen);

                // Doc (1 STR + 2 Challenger = 3 damage) vs Elsa (3 WP) — Elsa should be banished
                expect(context.elsaSnowQueen).toBeInZone('discard');
                // Doc takes 2 damage from Elsa (2 STR) minus 2 Resist = 0 damage
                expect(context.docBoldKnight.damage).toBe(0);
            });

            it('should allow choosing nothing (optional)', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.angelaNightWarrior);
                context.player1.clickPrompt('Play Angela');

                context.player1.clickPrompt('Choose nothing');

                // Angela should be in play, no buff applied
                expect(context.angelaNightWarrior).toBeInZone('character');
            });
        });

        describe('[ETERNAL NIGHT] - suppresses Stone by Day on friendly Gargoyle characters', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'angela_night warrior',
                            { card: 'bronx_ferocious beast', exerted: true }
                        ],
                        hand: ['stitch_rock star', 'elsa_snow queen', 'doc_bold knight'],
                        deck: ['basil_practiced detective']
                    },
                    player2: {
                        character: ['ariel_adventurous collector']
                    }
                });
            });

            it('should allow Gargoyle characters to ready even with 3+ cards in hand', function () {
                const { context } = contextRef;

                expect(context.bronxFerociousBeast.exerted).toBe(true);
                expect(context.player1.hand.length).toBe(3);

                // Pass to next turn — Bronx should ready despite having 3+ cards
                context.player1.passAction();
                context.player2.passAction();

                // After drawing, player has 4 cards — normally Stone by Day prevents readying
                expect(context.player1.hand.length).toBe(4);
                // But Angela suppresses Stone by Day — Bronx should be ready
                expect(context.bronxFerociousBeast.exerted).toBe(false);
            });
        });

        describe('[ETERNAL NIGHT] - Stone by Day returns when Angela leaves play', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            { card: 'angela_night warrior', damage: 1 },
                            { card: 'bronx_ferocious beast', exerted: true }
                        ],
                        hand: ['stitch_rock star', 'elsa_snow queen', 'doc_bold knight'],
                        deck: ['basil_practiced detective']
                    },
                    player2: {
                        hand: ['fire the cannons!'],
                        inkwell: 5
                    }
                });
            });

            it('should restore Stone by Day when Angela is banished', function () {
                const { context } = contextRef;

                // Pass to opponent turn
                context.player1.passAction();

                // Angela has 3 WP, 1 pre-existing damage. Fire the Cannons deals 2 → 3 total → banished
                context.player2.clickCard(context.fireTheCannons);
                context.player2.clickPrompt('Play Fire the Cannons!');
                context.player2.clickCard(context.angelaNightWarrior);

                expect(context.angelaNightWarrior).toBeInZone('discard');

                context.player2.passAction();

                // Player 1's turn — Bronx should NOT ready (Stone by Day is back, hand >= 3)
                expect(context.player1.hand.length).toBeGreaterThanOrEqual(3);
                expect(context.bronxFerociousBeast.exerted).toBe(true);
            });
        });

        describe('[ETERNAL NIGHT] - does not affect opponent Gargoyle characters', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['angela_night warrior']
                    },
                    player2: {
                        character: [{ card: 'bronx_ferocious beast', exerted: true }],
                        hand: ['stitch_rock star', 'elsa_snow queen', 'doc_bold knight'],
                        deck: ['basil_practiced detective']
                    }
                });
            });

            it('should not suppress Stone by Day on opponent Gargoyle characters', function () {
                const { context } = contextRef;

                expect(context.bronxFerociousBeast.exerted).toBe(true);

                // Pass to opponent's turn
                context.player1.passAction();

                // Opponent has 3+ cards — Stone by Day should still prevent Bronx from readying
                expect(context.player2.hand.length).toBeGreaterThanOrEqual(3);
                expect(context.bronxFerociousBeast.exerted).toBe(true);
            });
        });
    });
});
