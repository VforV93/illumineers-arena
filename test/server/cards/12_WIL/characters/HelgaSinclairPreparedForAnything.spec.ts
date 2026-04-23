describe('Helga Sinclair Prepared For Anything', function () {
    integration(function (contextRef) {
        // =====================================================================
        // [Combat Training] — quest trigger: deal 1 damage to chosen opposing
        // character; 2 damage instead if 2+ cards were put into your discard
        // this turn.
        // Helga stats: S:5, W:5, L:2, cost:6
        // =====================================================================

        describe('[Combat Training] - deals 1 damage when fewer than 2 cards in discard this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['helga sinclair_prepared for anything'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['pete_games referee']  // W:3
                    }
                });
            });

            it('should deal 1 damage to the chosen opposing character when fewer than 2 cards are in discard this turn', function () {
                const { context } = contextRef;

                expect(context.peteGamesReferee.damage).toBe(0);

                context.player1.clickCard(context.helgaSinclairPreparedForAnything);
                context.player1.clickPrompt('Quest');

                // [Combat Training] fires — select Pete as the target
                expect(context.player1).toBeAbleToSelect(context.peteGamesReferee);
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.peteGamesReferee.damage).toBe(1);
            });
        });

        describe('[Combat Training] - deals 2 damage when 2+ cards were put into discard this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'helga sinclair_prepared for anything',
                            'lenny_toy binoculars',       // S:0, W:2 — will be banished by pete
                            'agustin madrigal_clumsy dad' // S:2, W:2 — will be banished by pete
                        ],
                        inkwell: 5
                    },
                    player2: {
                        character: [
                            { card: 'pete_games referee', exerted: true },  // S:3 for challenges
                            'mr. incredible_taking out the trash'             // W:5, fresh target for Helga
                        ]
                    }
                });
            });

            it('should deal 2 damage to the chosen opposing character after 2 cards were put into discard this turn', function () {
                const { context } = contextRef;

                // Challenge 1: lenny (S:0, W:2) vs pete (S:3) → lenny banished (1 card in discard)
                context.player1.clickCard(context.lennyToyBinoculars);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);
                expect(context.lennyToyBinoculars).toBeInZone('discard');

                // Challenge 2: agustin (S:2, W:2) vs pete (S:3, still exerted) → agustin banished (2 in discard)
                context.player1.clickCard(context.agustinMadrigalClumsyDad);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);
                expect(context.agustinMadrigalClumsyDad).toBeInZone('discard');

                // Quest with Helga — condition met (2+ cards in discard this turn)
                context.player1.clickCard(context.helgaSinclairPreparedForAnything);
                context.player1.clickPrompt('Quest');

                // [Combat Training] fires with 2-damage version — target Mr. Incredible (W:5, undamaged)
                expect(context.player1).toBeAbleToSelect(context.mrIncredibleTakingOutTheTrash);
                context.player1.clickCard(context.mrIncredibleTakingOutTheTrash);

                expect(context.mrIncredibleTakingOutTheTrash.damage).toBe(2);
            });
        });

        describe('[Combat Training] - can banish opposing character if damage is lethal', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'helga sinclair_prepared for anything',
                            'lenny_toy binoculars',
                            'agustin madrigal_clumsy dad'
                        ],
                        inkwell: 5
                    },
                    player2: {
                        // basil has W:1 — will be banished by 2 damage
                        character: [{ card: 'basil_practiced detective', exerted: true }, { card: 'pete_games referee', exerted: true }]
                    }
                });
            });

            it('should banish the opposing character when 2 damage is lethal', function () {
                const { context } = contextRef;

                // Put 2 cards in discard this turn via challenges
                context.player1.clickCard(context.lennyToyBinoculars);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);
                expect(context.lennyToyBinoculars).toBeInZone('discard');

                context.player1.clickCard(context.agustinMadrigalClumsyDad);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);
                expect(context.agustinMadrigalClumsyDad).toBeInZone('discard');

                // Quest with Helga — 2-damage version fires
                context.player1.clickCard(context.helgaSinclairPreparedForAnything);
                context.player1.clickPrompt('Quest');

                // Target Basil (W:1) — 2 damage is lethal
                expect(context.player1).toBeAbleToSelect(context.basilPracticedDetective);
                context.player1.clickCard(context.basilPracticedDetective);

                expect(context.basilPracticedDetective).toBeInZone('discard');
            });
        });
    });
});
