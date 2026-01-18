describe('Judy Hopps - Lead Detective', function() {
    integration(function(contextRef) {
        describe('[LATERAL THINKING] during your turn', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['judy hopps_lead detective', 'basil_practiced detective']
                    },
                    player2: {
                        character: [{ card: 'ariel_adventurous collector', exerted: true }]
                    }
                });
            });

            it('should give your Detective characters Alert and Resist +2', function () {
                const { context } = contextRef;

                expect(context.basilPracticedDetective.hasSomeKeyword('alert')).toBeTrue();
                expect(context.basilPracticedDetective.hasSomeKeyword('resist')).toBeTrue();
                expect(context.basilPracticedDetective.getNumericKeywordTotal('resist')).toBe(2);

                context.player1.clickCard(context.basilPracticedDetective);
                context.player1.clickPrompt('Challenge');

                expect(context.player1).toBeAbleToSelect(context.arielAdventurousCollector);
                context.player1.clickCard(context.arielAdventurousCollector);

                expect(context.basilPracticedDetective.damage).toBe(0);
                expect(context.arielAdventurousCollector.damage).toBe(2);
            });
        });

        describe('[LATERAL THINKING] outside your turn', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['judy hopps_lead detective', 'basil_practiced detective']
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should not grant Alert or Resist on opponent turn', function () {
                const { context } = contextRef;

                context.player1.passAction();

                expect(context.basilPracticedDetective.hasSomeKeyword('alert')).toBeFalse();
                expect(context.basilPracticedDetective.hasSomeKeyword('resist')).toBeFalse();
            });
        });

        describe('when Judy leaves play', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'judy hopps_lead detective',
                            'basil_practiced detective'
                        ]
                    },
                    player2: {
                        character: [{ card: 'maleficent_monstrous dragon', exerted: true }]
                    }
                });
            });

            it('should remove granted keywords from your Detectives', function () {
                const { context } = contextRef;

                // Keywords are active while Judy is in play on your turn
                expect(context.basilPracticedDetective.hasSomeKeyword('alert')).toBeTrue();
                expect(context.basilPracticedDetective.hasSomeKeyword('resist')).toBeTrue();
                expect(context.basilPracticedDetective.getNumericKeywordTotal('resist')).toBe(2);

                context.player1.clickCard(context.judyHoppsLeadDetective);
                context.player1.clickPrompt('Challenge');
                expect(context.player1).toBeAbleToSelectExactly([context.maleficentMonstrousDragon]);
                context.player1.clickCard(context.maleficentMonstrousDragon);

                expect(context.judyHoppsLeadDetective).toBeInZone('discard');
                expect(context.basilPracticedDetective.hasSomeKeyword('alert')).toBeFalse();
                expect(context.basilPracticedDetective.hasSomeKeyword('resist')).toBeFalse();
                expect(context.basilPracticedDetective.getNumericKeywordTotal('resist')).toBeNull();
            });
        });
    });
});
