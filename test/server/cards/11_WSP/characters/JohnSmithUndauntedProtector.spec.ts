describe('John Smith Undaunted Protector', function() {
    integration(function(contextRef) {
        describe('[DO YOUR WORST] - opponent action targeting chosen character', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['fire the cannons!'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['john smith_undaunted protector', 'elsa_snow queen']
                    }
                });
            });

            it('should force opponent to target John Smith with actions', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.fireTheCannons);
                context.player1.clickPrompt('Play Fire the Cannons!');

                expect(context.player1).toBeAbleToSelectExactly([context.johnSmithUndauntedProtector]);
                context.player1.clickCard(context.johnSmithUndauntedProtector);

                expect(context.johnSmithUndauntedProtector.damage).toBe(2);
                expect(context.elsaSnowQueen.damage).toBe(0);
            });
        });

        describe('[DO YOUR WORST] - opponent when-played ability targeting chosen character', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['maid marian_delightful dreamer'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['john smith_undaunted protector', 'elsa_snow queen']
                    }
                });
            });

            it('should force opponent to target John Smith with when-played abilities', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.maidMarianDelightfulDreamer);
                context.player1.clickPrompt('Play Maid Marian');

                // Maid Marian's ability targets "chosen character" — must pick John Smith
                expect(context.player1).toBeAbleToSelectExactly([context.johnSmithUndauntedProtector]);
                context.player1.clickCard(context.johnSmithUndauntedProtector);

                expect(context.johnSmithUndauntedProtector.getStrength()).toBe(1);
            });
        });

        describe('[DO YOUR WORST] - opponent song targeting chosen character', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['you can fly!'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['john smith_undaunted protector', 'elsa_snow queen']
                    }
                });
            });

            it('should force opponent to target John Smith with songs', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.youCanFly);
                context.player1.clickPrompt('Play You Can Fly!');

                // You Can Fly! targets "chosen character" — must pick John Smith
                expect(context.player1).toBeAbleToSelectExactly([context.johnSmithUndauntedProtector]);
            });
        });

        describe('[DO YOUR WORST] - does not restrict own player actions', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['fire the cannons!'],
                        character: ['john smith_undaunted protector', 'doc_bold knight'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should not force own player to target John Smith', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.fireTheCannons);
                context.player1.clickPrompt('Play Fire the Cannons!');

                expect(context.player1).toBeAbleToSelectExactly([
                    context.johnSmithUndauntedProtector,
                    context.docBoldKnight,
                    context.elsaSnowQueen
                ]);
            });
        });

        describe('[DO YOUR WORST] - does not restrict own player when-played abilities', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['john smith_undaunted protector', 'elsa_snow queen'],
                        hand: ['megara_pulling the strings'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should allow own player to freely choose targets for when-played abilities', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.megaraPullingTheStrings);
                context.player1.clickPrompt('Play Megara');

                // Megara targets "chosen character" — own player is not restricted
                expect(context.player1).toBeAbleToSelectExactly([
                    context.johnSmithUndauntedProtector,
                    context.elsaSnowQueen,
                    context.megaraPullingTheStrings,
                    context.docBoldKnight
                ]);
            });
        });

        describe('[DO YOUR WORST] - does not restrict challenges (Bodyguard does)', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['doc_bold knight'],
                        inkwell: 5
                    },
                    player2: {
                        character: [
                            { card: 'john smith_undaunted protector', exerted: true },
                            { card: 'elsa_snow queen', exerted: true }
                        ]
                    }
                });
            });

            it('should only force John Smith as challenge target due to Bodyguard, not DO YOUR WORST', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickPrompt('Challenge');

                // John Smith has Bodyguard — Bodyguard forces challenges against him
                // DO YOUR WORST is not involved in challenge targeting
                expect(context.player1).toBeAbleToSelectExactly([context.johnSmithUndauntedProtector]);
                context.player1.clickCard(context.johnSmithUndauntedProtector);

                expect(context.johnSmithUndauntedProtector.damage).toBe(1);
            });
        });

        describe('[DO YOUR WORST] - challenge works normally when John Smith is not exerted', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['doc_bold knight'],
                        inkwell: 5
                    },
                    player2: {
                        // John Smith is NOT exerted — can't be challenged
                        character: [
                            'john smith_undaunted protector',
                            { card: 'elsa_snow queen', exerted: true }
                        ]
                    }
                });
            });

            it('should allow challenging other exerted characters when John Smith is not exerted', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickPrompt('Challenge');

                // John Smith is not exerted so cannot be challenged — only Elsa is valid
                // DO YOUR WORST does not interfere with challenges
                expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen]);
            });
        });

        describe('[BODYGUARD] + [DO YOUR WORST] - Bodyguard forces challenge targeting', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['doc_bold knight'],
                        inkwell: 5
                    },
                    player2: {
                        // John Smith has Bodyguard and is exerted — must be challenged over non-Bodyguard
                        character: [
                            { card: 'john smith_undaunted protector', exerted: true },
                            { card: 'stitch_rock star', exerted: true }
                        ]
                    }
                });
            });

            it('should force challenges against John Smith due to Bodyguard (not DO YOUR WORST)', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickPrompt('Challenge');

                // Bodyguard forces challenges against John Smith — Stitch is not selectable
                expect(context.player1).toBeAbleToSelectExactly([context.johnSmithUndauntedProtector]);
            });
        });
    });
});
