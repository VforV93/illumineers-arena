describe('Luisa Madrigal No Pressure', function () {
    integration(function (contextRef) {
        describe('[Shoulder the Burden] - moves up to 3 damage from chosen character to self', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        // Luisa: W=7. Pluto: W=5, holds 3 damage and survives.
                        character: [
                            'luisa madrigal_no pressure',
                            { card: 'pluto_rescue dog', damage: 3 }
                        ],
                        inkwell: 7
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should move 3 damage from a chosen friendly character to Luisa', function () {
                const { context } = contextRef;

                expect(context.plutoRescueDog.damage).toBe(3);
                expect(context.luisaMadrigalNoPressure.damage).toBe(0);

                context.player1.clickCard(context.luisaMadrigalNoPressure);
                context.player1.clickPrompt('Quest');

                // moveDamage source prompt — distribute 3 damage from Pluto.
                // Destination is fixed (Luisa = ability source) — auto-resolves, no prompt.
                context.player1.setMoveDamagePromptState(new Map([
                    [context.plutoRescueDog, 3]
                ]));

                expect(context.plutoRescueDog.damage).toBe(0);
                expect(context.luisaMadrigalNoPressure.damage).toBe(3);
            });
        });

        describe('[Shoulder the Burden] - can distribute less than 3 damage', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'luisa madrigal_no pressure',
                            { card: 'elsa_snow queen', damage: 2 }
                        ],
                        inkwell: 7
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should move fewer than 3 damage if only 2 available', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.luisaMadrigalNoPressure);
                context.player1.clickPrompt('Quest');

                context.player1.setMoveDamagePromptState(new Map([
                    [context.elsaSnowQueen, 2]
                ]));

                expect(context.elsaSnowQueen.damage).toBe(0);
                expect(context.luisaMadrigalNoPressure.damage).toBe(2);
            });
        });

        describe('[Shoulder the Burden] - passing does not move damage', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'luisa madrigal_no pressure',
                            { card: 'elsa_snow queen', damage: 2 }
                        ],
                        inkwell: 7
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should not move any damage when ability is passed', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.luisaMadrigalNoPressure);
                context.player1.clickPrompt('Quest');

                // Skip distribution by submitting empty map (canChooseNoTargets).
                context.player1.setMoveDamagePromptState(new Map());

                expect(context.elsaSnowQueen.damage).toBe(2);
                expect(context.luisaMadrigalNoPressure.damage).toBe(0);
            });
        });
    });
});
