describe('Grab Your Sword', function () {
    integration(function (contextRef) {
        describe('Grab Your Sword - Deal 2 damage to each opposing character', function () {
            describe('when opponent has multiple characters', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['grab your sword'],
                            inkwell: 5
                        },
                        player2: {
                            character: ['elsa_snow queen', 'doc_bold knight']
                        }
                    });
                });

                it('should deal 2 damage to each opposing character', function () {
                    const { context } = contextRef;

                    expect(context.elsaSnowQueen.damage).toBe(0);
                    expect(context.docBoldKnight.damage).toBe(0);

                    context.player1.clickCard(context.grabYourSword);
                    context.player1.clickPrompt('Play Grab Your Sword');

                    // Elsa W:3 - 2 damage = survives with 2 damage
                    expect(context.elsaSnowQueen.damage).toBe(2);
                    // Doc W:3 - 2 damage = survives with 2 damage
                    expect(context.docBoldKnight.damage).toBe(2);
                    expect(context.grabYourSword).toBeInZone('discard');
                });
            });

            describe('when player has characters in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['grab your sword'],
                            character: ['basil_practiced detective'],
                            inkwell: 5
                        },
                        player2: {
                            character: ['elsa_snow queen']
                        }
                    });
                });

                it('should not damage own characters', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.grabYourSword);
                    context.player1.clickPrompt('Play Grab Your Sword');

                    expect(context.elsaSnowQueen.damage).toBe(2);
                    expect(context.basilPracticedDetective.damage).toBe(0);
                });
            });

            describe('when sung by a character with cost 5 or more', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['grab your sword'],
                            character: ['magic broom_swift cleaner'],
                            inkwell: 0
                        },
                        player2: {
                            character: ['elsa_snow queen']
                        }
                    });
                });

                it('should allow singing with a cost 5+ character', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.grabYourSword);
                    context.player1.clickPrompt('Play Grab Your Sword (Sing)');
                    context.player1.clickCard(context.magicBroomSwiftCleaner);

                    expect(context.elsaSnowQueen.damage).toBe(2);
                    expect(context.magicBroomSwiftCleaner.exerted).toBe(true);
                });
            });
        });
    });
});
