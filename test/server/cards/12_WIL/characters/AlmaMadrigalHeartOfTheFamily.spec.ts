describe('Alma Madrigal Heart Of The Family', function () {
    integration(function (contextRef) {
        describe('[Find a Way] - moves 1 damage from a friendly character to an opposing character when questing', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'alma madrigal_heart of the family',
                            { card: 'doc_bold knight', damage: 2 }
                        ],
                        inkwell: 5
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should move 1 damage from a friendly character to an opposing character after questing', function () {
                const { context } = contextRef;

                expect(context.docBoldKnight.damage).toBe(2);
                expect(context.elsaSnowQueen.damage).toBe(0);

                context.player1.clickCard(context.almaMadrigalHeartOfTheFamily);
                context.player1.clickPrompt('Quest');

                // [Find a Way] optional trigger fires
                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Trigger');

                // Select source: Doc to heal
                context.player1.setMoveDamagePromptState(new Map([
                    [context.docBoldKnight, 1]
                ]));

                // Select destination: Elsa to receive the damage
                expect(context.player1).toBeAbleToSelect(context.elsaSnowQueen);
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.docBoldKnight.damage).toBe(1);
                expect(context.elsaSnowQueen.damage).toBe(1);
            });
        });

        describe('[Find a Way] - optional: can skip the damage move', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'alma madrigal_heart of the family',
                            { card: 'doc_bold knight', damage: 2 }
                        ],
                        inkwell: 5
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should not move any damage when the ability is passed', function () {
                const { context } = contextRef;

                expect(context.docBoldKnight.damage).toBe(2);
                expect(context.elsaSnowQueen.damage).toBe(0);

                context.player1.clickCard(context.almaMadrigalHeartOfTheFamily);
                context.player1.clickPrompt('Quest');

                context.player1.clickPrompt('Pass');

                // Damage unchanged
                expect(context.docBoldKnight.damage).toBe(2);
                expect(context.elsaSnowQueen.damage).toBe(0);
            });
        });

        describe('[Find a Way] - can choose no source when no friendly characters have damage', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'alma madrigal_heart of the family',
                            'doc_bold knight'
                        ],
                        inkwell: 5
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should resolve without moving damage when no friendly characters have damage', function () {
                const { context } = contextRef;

                expect(context.docBoldKnight.damage).toBe(0);
                expect(context.elsaSnowQueen.damage).toBe(0);

                context.player1.clickCard(context.almaMadrigalHeartOfTheFamily);
                context.player1.clickPrompt('Quest');

                // Optional trigger: with no damaged friendly chars moveDamage has no valid sources,
                // so the optional auto-resolves with no effect (no Trigger/Pass prompt appears)
                expect(context.elsaSnowQueen.damage).toBe(0);
            });
        });
    });
});
