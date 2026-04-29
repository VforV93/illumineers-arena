describe('Isabela Madrigal Perfectly In Control', function () {
    integration(function (contextRef) {
        describe('[Feel Better] (when played) - moves damage from chosen character to self', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['isabela madrigal_perfectly in control'],
                        character: [{ card: 'elsa_snow queen', damage: 2 }],
                        inkwell: 10
                    },
                    player2: {}
                });
            });

            it('should move all damage from chosen character to Isabela when played', function () {
                const { context } = contextRef;

                expect(context.elsaSnowQueen.damage).toBe(2);

                context.player1.clickCard(context.isabelaMadrigalPerfectlyInControl);
                context.player1.clickPrompt('Play Isabela Madrigal');

                // targetResolver picks the source character (Elsa).
                // Destination is fixed (Isabela = ability source) — no destination prompt.
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen.damage).toBe(0);
                expect(context.isabelaMadrigalPerfectlyInControl.damage).toBe(2);
            });

            it('should not move damage when ability is passed', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.isabelaMadrigalPerfectlyInControl);
                context.player1.clickPrompt('Play Isabela Madrigal');

                // Skip the targetResolver via Choose nothing (canChooseNoCards).
                context.player1.clickPrompt('Choose nothing');

                expect(context.elsaSnowQueen.damage).toBe(2);
                expect(context.isabelaMadrigalPerfectlyInControl.damage).toBe(0);
            });
        });

        describe('[Feel Better] (when questing) - moves damage from chosen character to self', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'isabela madrigal_perfectly in control',
                            { card: 'elsa_snow queen', damage: 2 }
                        ],
                        inkwell: 10
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should move damage when Isabela quests', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.isabelaMadrigalPerfectlyInControl);
                context.player1.clickPrompt('Quest');

                // targetResolver picks the source — destination auto-resolves to Isabela.
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen.damage).toBe(0);
                expect(context.isabelaMadrigalPerfectlyInControl.damage).toBe(2);
            });
        });

        describe('[Self-Care] - removes all damage from self at end of turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'isabela madrigal_perfectly in control', damage: 3 }],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should remove all damage from Isabela at end of her turn when triggered', function () {
                const { context } = contextRef;

                expect(context.isabelaMadrigalPerfectlyInControl.damage).toBe(3);

                context.player1.passAction();

                // End of player1's turn triggers Self-Care (optional)
                context.player1.clickPrompt('Trigger');

                expect(context.isabelaMadrigalPerfectlyInControl.damage).toBe(0);
            });

            it('should not remove damage when Self-Care is passed', function () {
                const { context } = contextRef;

                context.player1.passAction();

                context.player1.clickPrompt('Pass');

                expect(context.isabelaMadrigalPerfectlyInControl.damage).toBe(3);
            });
        });
    });
});
