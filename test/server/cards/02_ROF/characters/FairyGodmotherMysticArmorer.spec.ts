describe('Fairy Godmother Mystic Armorer', function () {
    integration(function (contextRef) {
        describe('[FORGET THE COACH, HERE\'S A SWORD] Whenever this character quests, your characters gain Challenger +3 and return-to-hand on banish this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'fairy godmother_mystic armorer',
                            'elsa_snow queen'
                        ]
                    },
                    player2: {
                        // yzma S:4 W:4 exerted — player1 challenges yzma with elsa (Challenger+3 = S:5 vs W:4)
                        character: [{ card: 'yzma_scary beyond all reason', exerted: true }]
                    }
                });
            });

            it('should give all player1 characters Challenger +3 after questing', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.fairyGodmotherMysticArmorer);
                context.player1.clickPrompt('Quest');

                expect(context.elsaSnowQueen.hasSomeKeyword('challenger')).toBe(true);
                expect(context.elsaSnowQueen.getNumericKeywordTotal('challenger')).toBe(3);
            });

            it('should auto-return a banished character to hand this turn (non-optional)', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.fairyGodmotherMysticArmorer);
                context.player1.clickPrompt('Quest');

                // Elsa now has Challenger+3 (S:2+3=5) and return-to-hand on banish
                // Player1 challenges exerted Yzma (W:4) with Elsa (S:5 ≥ W:4 → Yzma banished)
                // Yzma S:4 ≥ Elsa W:3 → Elsa also banished → triggers return to hand
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.yzmaScaryBeyondAllReason);

                // Non-optional — elsa auto-returns to hand
                expect(context.elsaSnowQueen).toBeInZone('hand');
            });
        });
    });
});
