describe('The Leviathan Guardian Of Atlantis', function () {
    integration(function (contextRef) {
        describe('[It\'s A Machine!] - banishes opposing characters when 2+ cards in discard', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['the leviathan_guardian of atlantis', 'lyle tiberius rourke_crystallized commander', 'elsa_snow queen'],
                        // Distinct names from player2's characters so the test proxy is not ambiguous after dangerous plan draws.
                        deck: ['hamm_piggy bank', 'basil_practiced detective'],
                        inkwell: 16
                    },
                    player2: {
                        // pete: S=3, doc: S=1 → total 4, fits within budget ≤10.
                        character: ['pete_games referee', 'doc_bold knight']
                    }
                });
            });

            it('should banish chosen opposing characters when condition met', function () {
                const { context } = contextRef;

                // Play dangerous plan → goes to discard + random draw card discarded (2+ in discard)
                context.player1.clickCard(context.lyleTiberiusRourkeCrystallizedCommander);
                context.player1.clickPrompt('Play Lyle Tiberius Rourke');

                // Now play Leviathan
                context.player1.clickCard(context.theLeviathanGuardianOfAtlantis);
                context.player1.clickPrompt('Play The Leviathan');

                // MaxStat selector opens directly (canChooseNoCards: true; no Trigger/Pass modal).
                // Pete (S=3) + Doc (S=1) = 4 ≤ 10
                context.player1.clickCard(context.peteGamesReferee);
                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickPrompt('Done');

                expect(context.peteGamesReferee).toBeInZone('discard');
                expect(context.docBoldKnight).toBeInZone('discard');
            });

            it('should banish nothing when player commits with no selection', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.lyleTiberiusRourkeCrystallizedCommander);
                context.player1.clickPrompt('Play Lyle Tiberius Rourke');

                context.player1.clickCard(context.theLeviathanGuardianOfAtlantis);
                context.player1.clickPrompt('Play The Leviathan');

                // Commit with no targets selected via Choose nothing — both opposing characters survive.
                context.player1.clickPrompt('Choose nothing');

                expect(context.peteGamesReferee).toBeInZone('character');
                expect(context.docBoldKnight).toBeInZone('character');
            });
        });

        describe('[It\'s A Machine!] - enforces total Strength budget', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['the leviathan_guardian of atlantis', 'lyle tiberius rourke_crystallized commander', 'elsa_snow queen'],
                        deck: ['hamm_piggy bank', 'basil_practiced detective'],
                        inkwell: 16
                    },
                    player2: {
                        // omnidroid_v.9: S=4. mr.incredible_taking out the trash: S=4. mufasa_among the stars: S=5.
                        // Picking 2 of these (4+5=9 OK; 4+4+5=13 over budget) tests the enforcement.
                        character: ['omnidroid_v.9', 'mr. incredible_taking out the trash', 'mufasa_among the stars']
                    }
                });
            });

            it('should make a card unselectable when adding it would exceed total Strength 10', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.lyleTiberiusRourkeCrystallizedCommander);
                context.player1.clickPrompt('Play Lyle Tiberius Rourke');

                context.player1.clickCard(context.theLeviathanGuardianOfAtlantis);
                context.player1.clickPrompt('Play The Leviathan');

                // Pick Mr. Incredible (S=4) and Mufasa (S=5) → total 9.
                context.player1.clickCard(context.mrIncredibleTakingOutTheTrash);
                context.player1.clickCard(context.mufasaAmongTheStars);

                // Adding Omnidroid (S=4) would push total to 13 > 10 → not selectable.
                expect(context.player1).not.toBeAbleToSelect(context.omnidroidV9);

                context.player1.clickPrompt('Done');

                expect(context.mrIncredibleTakingOutTheTrash).toBeInZone('discard');
                expect(context.mufasaAmongTheStars).toBeInZone('discard');
                expect(context.omnidroidV9).toBeInZone('character');
            });
        });

        describe('[It\'s A Machine!] - does not trigger when fewer than 2 cards in discard', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['the leviathan_guardian of atlantis'],
                        inkwell: 10
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should not trigger when no cards were discarded this turn', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.theLeviathanGuardianOfAtlantis);
                context.player1.clickPrompt('Play The Leviathan');

                // No prompt for optional selection — condition not met
                expect(context.peteGamesReferee).toBeInZone('character');
            });
        });
    });
});
