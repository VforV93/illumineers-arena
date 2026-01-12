describe('Madam Mim - Tiny Adversary', function() {
    integration(function(contextRef) {
        describe('Madam Mim Tiny Adversary [ZIM ZABBERIM BIM] ability', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['madam mim_tiny adversary', 'elsa_snow queen']
                    }
                });
            });

            it('should give other characters Challenger +1', function () {
                const { context } = contextRef;

                // Elsa should have Challenger +1 from Madam Mim
                expect(context.elsaSnowQueen.hasSomeKeyword('challenger')).toBe(true);
                expect(context.elsaSnowQueen.getNumericKeywordTotal('challenger')).toBe(1);
            });

            it('should have Challenger +1 as a base keyword', function () {
                const { context } = contextRef;

                // Madam Mim has Challenger +1 as a base keyword
                expect(context.madamMimTinyAdversary.hasSomeKeyword('challenger')).toBe(true);
                expect(context.madamMimTinyAdversary.getNumericKeywordTotal('challenger')).toBe(1);
            });
        });

        describe('when multiple characters are in play', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['madam mim_tiny adversary', 'elsa_snow queen', 'doc_bold knight', 'ariel_adventurous collector']
                    }
                });
            });

            it('should give Challenger +1 to all other characters', function () {
                const { context } = contextRef;

                // All other characters should have exactly Challenger +1
                expect(context.elsaSnowQueen.hasSomeKeyword('challenger')).toBe(true);
                expect(context.elsaSnowQueen.getNumericKeywordTotal('challenger')).toBe(1);

                expect(context.docBoldKnight.hasSomeKeyword('challenger')).toBe(true);
                expect(context.docBoldKnight.getNumericKeywordTotal('challenger')).toBe(1);

                expect(context.arielAdventurousCollector.hasSomeKeyword('challenger')).toBe(true);
                expect(context.arielAdventurousCollector.getNumericKeywordTotal('challenger')).toBe(1);

                // Madam Mim has exactly Challenger +1 as a base keyword (not additional from the ability)
                expect(context.madamMimTinyAdversary.hasSomeKeyword('challenger')).toBe(true);
                expect(context.madamMimTinyAdversary.getNumericKeywordTotal('challenger')).toBe(1);
            });
        });

        describe('when character is played after Madam Mim', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['madam mim_tiny adversary'],
                        hand: ['elsa_snow queen'],
                        inkwell: 6
                    }
                });
            });

            it('should grant Challenger +1 to newly played character', function () {
                const { context } = contextRef;

                // Play Elsa
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Play Elsa');

                // Elsa should immediately have exactly Challenger +1
                expect(context.elsaSnowQueen).toBeInZone('character');
                expect(context.elsaSnowQueen.hasSomeKeyword('challenger')).toBe(true);
                expect(context.elsaSnowQueen.getNumericKeywordTotal('challenger')).toBe(1);
            });
        });

        describe('when Madam Mim leaves play', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            { card: 'madam mim_tiny adversary', exerted: true },  // 0 strength, 3 willpower
                            'elsa_snow queen',
                            'doc_bold knight'
                        ]
                    },
                    player2: {
                        character: ['pete_games referee']  // 4 strength, 5 willpower - will banish Madam Mim
                    }
                });
            });

            it('should remove Challenger +1 from other characters when Madam Mim is banished', function () {
                const { context } = contextRef;

                // Verify characters have Challenger initially
                expect(context.elsaSnowQueen.hasSomeKeyword('challenger')).toBe(true);
                expect(context.docBoldKnight.hasSomeKeyword('challenger')).toBe(true);

                // Pass turn
                context.player1.passAction();

                // Player 2 challenges Madam Mim with Pete (4 strength vs 3 willpower = banished)
                context.player2.clickCard(context.peteGamesReferee);
                context.player2.clickPrompt('Challenge');
                expect(context.player2).toBeAbleToSelectExactly([context.madamMimTinyAdversary]);
                context.player2.clickCard(context.madamMimTinyAdversary);

                // Madam Mim should be in discard (banished)
                expect(context.madamMimTinyAdversary).toBeInZone('discard');

                // Other characters should no longer have Challenger
                expect(context.elsaSnowQueen.hasSomeKeyword('challenger')).toBe(false);
                expect(context.docBoldKnight.hasSomeKeyword('challenger')).toBe(false);
            });
        });

        describe('interaction with opponent characters', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['madam mim_tiny adversary', 'elsa_snow queen']
                    },
                    player2: {
                        character: ['doc_bold knight', 'ariel_adventurous collector']
                    }
                });
            });

            it('should NOT give Challenger +1 to opponent characters', function () {
                const { context } = contextRef;

                // Player 1's Elsa should have Challenger
                expect(context.elsaSnowQueen.hasSomeKeyword('challenger')).toBe(true);

                // Player 2's characters should NOT have Challenger
                expect(context.docBoldKnight.hasSomeKeyword('challenger')).toBe(false);
                expect(context.arielAdventurousCollector.hasSomeKeyword('challenger')).toBe(false);
            });
        });

        describe('Challenger bonus in combat', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'madam mim_tiny adversary',
                            'doc_bold knight'  // 1 strength, with Challenger +1 should deal 2
                        ]
                    },
                    player2: {
                        character: [
                            { card: 'pete_games referee', exerted: true }  // 4 strength, 5 willpower
                        ]
                    }
                });
            });

            it('should add +1 strength when challenging with Challenger +1', function () {
                const { context } = contextRef;

                // Doc should have exactly Challenger +1
                expect(context.docBoldKnight.hasSomeKeyword('challenger')).toBe(true);
                expect(context.docBoldKnight.getNumericKeywordTotal('challenger')).toBe(1);

                // Doc challenges Pete
                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickPrompt('Challenge');
                expect(context.player1).toBeAbleToSelectExactly([context.peteGamesReferee]);
                context.player1.clickCard(context.peteGamesReferee);

                // Doc (1 strength + 1 from Challenger) = 2 damage
                // Pete has 5 willpower, so should take 2 damage
                expect(context.peteGamesReferee.damage).toBe(2);

                // Doc has 3 willpower, Pete does 4 damage, so Doc should be defeated
                expect(context.docBoldKnight).toBeInZone('discard');
            });
        });
    });
});
