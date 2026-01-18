describe('Arthur King Victorious', function() {
    integration(function(contextRef) {
        describe('when played to empower an ally', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['arthur_king victorious'],
                        character: ['doc_bold knight'],
                        inkwell: 7
                    },
                    player2: {
                        character: ['basil_practiced detective']
                    }
                });
            });

            it('grants Challenger +2 and Resist +2 this turn', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.arthurKingVictorious);
                context.player1.clickPrompt('Play Arthur');
                context.player1.clickCard(context.docBoldKnight);

                expect(context.docBoldKnight.hasSomeKeyword('challenger')).toBeTrue();
                expect(context.docBoldKnight.getNumericKeywordTotal('challenger')).toBe(2);
                expect(context.docBoldKnight.hasSomeKeyword('resist')).toBeTrue();
                expect(context.docBoldKnight.getNumericKeywordTotal('resist')).toBe(2);
            });
        });

        describe('allowing a character to challenge ready characters', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['arthur_king victorious'],
                        character: ['doc_bold knight'],
                        inkwell: 7
                    },
                    player2: {
                        character: ['basil_practiced detective']
                    }
                });
            });

            it('lets the chosen character challenge a ready opponent and benefit from the buffs', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.arthurKingVictorious);
                context.player1.clickPrompt('Play Arthur');
                context.player1.clickCard(context.docBoldKnight);

                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickPrompt('Challenge');

                expect(context.player1).toBeAbleToSelectExactly([context.basilPracticedDetective]);
                context.player1.clickCard(context.basilPracticedDetective);

                expect(context.basilPracticedDetective).toBeInZone('discard');
                expect(context.docBoldKnight.damage).toBe(0);
                expect(context.docBoldKnight).toBeInZone('character');
            });
        });

        describe('challenging a ready bodyguard', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['arthur_king victorious'],
                        character: ['doc_bold knight'],
                        inkwell: 7
                    },
                    player2: {
                        character: ['tuk tuk_disarmingly cute'] // ready Bodyguard, normally unchallengeable while ready
                    }
                });
            });

            it('lets the buffed character select a ready Bodyguard and attempt the challenge', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.arthurKingVictorious);
                context.player1.clickPrompt('Play Arthur');
                context.player1.clickCard(context.docBoldKnight);

                expect(context.docBoldKnight.hasSomeKeyword('challenger')).toBeTrue();
                expect(context.docBoldKnight.getNumericKeywordTotal('challenger')).toBe(2);
                expect(context.docBoldKnight.hasSomeKeyword('resist')).toBeTrue();

                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickPrompt('Challenge');

                // The ready Bodyguard should now be a legal target thanks to CanAttackReadyCharacters
                expect(context.player1).toBeAbleToSelectExactly([context.tukTukDisarminglyCute]);
                context.player1.clickCard(context.tukTukDisarminglyCute);

                expect(context.docBoldKnight.exerted).toBeTrue();
                expect(context.tukTukDisarminglyCute).toBeInZone('discard'); // takes 1 damage after Resist +2 on a 1-willpower bodyguard
                expect(context.docBoldKnight.damage).toBe(0);
            });
        });
    });
});
