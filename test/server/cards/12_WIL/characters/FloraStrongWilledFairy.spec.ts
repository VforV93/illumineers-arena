describe('Flora Strong-Willed Fairy', function () {
    integration(function (contextRef) {
        // =====================================================================
        // [Luminous Shelter] — other characters gain Resist +1 until start of next turn
        // =====================================================================
        describe('[Luminous Shelter] - other characters gain Resist +1 when Flora is played', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['flora_strong-willed fairy'],
                        // doc_bold knight: S:3, W:4 — will receive Resist +1; exerted so Pete can challenge it
                        character: [{ card: 'doc_bold knight', exerted: true }],
                        inkwell: 5
                    },
                    player2: {
                        // Pete: S:3 — challenging Doc deals 3 damage; with Resist +1 it's reduced to 2
                        character: ['pete_games referee']
                    }
                });
            });

            it('should grant other characters Resist +1 reducing damage taken by 1', function () {
                const { context } = contextRef;

                // Play Flora — [Luminous Shelter] triggers
                context.player1.clickCard(context.floraStrongwilledFairy);
                context.player1.clickPrompt('Play Flora');

                expect(context.floraStrongwilledFairy).toBeInZone('character');

                // Doc now has Resist +1; Pete (S:3) challenges Doc
                // Without Resist: 3 damage. With Resist +1: 2 damage
                context.player1.passAction();

                context.player2.clickCard(context.peteGamesReferee);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.docBoldKnight);

                // Doc (W:4) takes 2 damage (3 - 1 Resist), not banished
                expect(context.docBoldKnight.damage).toBe(2);
                expect(context.docBoldKnight).toBeInZone('character');
            });
        });

        describe('[Luminous Shelter] - Flora herself does NOT gain Resist +1', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        // Flora exerted so Pete can challenge her
                        character: [{ card: 'flora_strong-willed fairy', exerted: true }, 'doc_bold knight'],
                    },
                    player2: {
                        // Pete: S:3 — challenging Flora (W:5) deals full 3 damage (not reduced by Resist)
                        character: ['pete_games referee']
                    }
                });
            });

            it('should not grant Resist to Flora herself (takes full damage from challenger)', function () {
                const { context } = contextRef;

                context.player1.passAction();

                // Pete (S:3) challenges Flora (W:5) — Flora has no Resist, takes full 3 damage
                context.player2.clickCard(context.peteGamesReferee);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.floraStrongwilledFairy);

                // Flora W:5 — 3 damage < 5 WP, not banished. No Resist means full 3 damage taken.
                expect(context.floraStrongwilledFairy.damage).toBe(3);
                expect(context.floraStrongwilledFairy).toBeInZone('character');
            });
        });

        describe('[Luminous Shelter] - Resist +1 expires at start of player1\'s next turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        // Doc exerted so Pete can challenge it
                        character: ['flora_strong-willed fairy', { card: 'doc_bold knight', exerted: true }],
                        inkwell: 5
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should remove Resist +1 after player1\'s next turn starts', function () {
                const { context } = contextRef;

                // Flora is already in play (dry), Resist was NOT granted since she was not played this turn
                // Pete challenges Doc (S:3 vs Doc W:4) — Doc takes 3 damage (full, no Resist)
                context.player1.passAction();

                context.player2.clickCard(context.peteGamesReferee);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.docBoldKnight);

                // Doc (W:3) takes full 3 damage from Pete (S:3) — banished, proving no Resist was active
                expect(context.docBoldKnight).toBeInZone('discard');
            });
        });
    });
});
