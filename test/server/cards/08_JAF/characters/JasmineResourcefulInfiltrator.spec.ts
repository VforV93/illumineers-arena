describe('Jasmine Resourceful Infiltrator', function() {
    integration(function(contextRef) {
        describe('Jasmine Resourceful Infiltrator\'s ability, when you play this character, you may give another chosen character Resist +1 until the start of your next turn', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['jasmine_resourceful infiltrator'],
                        character: ['elsa_snow queen', 'doc_bold knight']
                    },
                    player2: {
                        character: ['basil_practiced detective']
                    }
                });
            });

            it('should grant Resist +1 to another character until the start of your next turn', function () {
                const { context } = contextRef;

                expect(context.elsaSnowQueen.hasSomeKeyword('resist')).toBeFalse();

                context.player1.clickCard(context.jasmineResourcefulInfiltrator);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Jasmine',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Jasmine');

                expect(context.jasmineResourcefulInfiltrator).toBeInZone('character');

                expect(context.player1).toBeAbleToSelectAllOf([
                    context.elsaSnowQueen,
                    context.docBoldKnight,
                    context.basilPracticedDetective
                ]);
                expect(context.player1).toBeAbleToSelectNoneOf([context.jasmineResourcefulInfiltrator]);

                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen.hasSomeKeyword('resist')).toBeTrue();
                expect(context.elsaSnowQueen.getNumericKeywordTotal('resist')).toBe(1);

                context.player1.passAction();
                context.player2.passAction();

                expect(context.elsaSnowQueen.hasSomeKeyword('resist')).toBeFalse();
                expect(context.elsaSnowQueen.getNumericKeywordTotal('resist')).toBeNull();
            });

            it('should allow choosing an opponent character', function () {
                const { context } = contextRef;

                expect(context.basilPracticedDetective.hasSomeKeyword('resist')).toBeFalse();

                context.player1.clickCard(context.jasmineResourcefulInfiltrator);
                context.player1.clickPrompt('Play Jasmine');

                expect(context.player1).toBeAbleToSelectExactly([
                    context.elsaSnowQueen,
                    context.docBoldKnight,
                    context.basilPracticedDetective
                ]);

                context.player1.clickCard(context.basilPracticedDetective);

                expect(context.basilPracticedDetective.hasSomeKeyword('resist')).toBeTrue();
                expect(context.basilPracticedDetective.getNumericKeywordTotal('resist')).toBe(1);
            });

            it('should allow declining the optional ability', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.jasmineResourcefulInfiltrator);
                context.player1.clickPrompt('Play Jasmine');

                expect(context.player1).toHaveEnabledPromptButton('Choose nothing');
                context.player1.clickPrompt('Choose nothing');

                expect(context.elsaSnowQueen.hasSomeKeyword('resist')).toBeFalse();
                expect(context.docBoldKnight.hasSomeKeyword('resist')).toBeFalse();
                expect(context.basilPracticedDetective.hasSomeKeyword('resist')).toBeFalse();
            });
        });
    });
});
