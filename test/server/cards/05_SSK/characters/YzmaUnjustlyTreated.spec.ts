describe('Yzma Unjustly Treated', function () {
    integration(function (contextRef) {
        describe('[I\'M WARNING YOU!] During your turn, whenever one of your characters banishes a character in a challenge, you may deal 1 damage to chosen character.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['yzma_unjustly treated', 'doc_bold knight']
                    },
                    player2: {
                        character: [
                            { card: 'grumpy_skeptical knight', exerted: true },
                            'elsa_snow queen'
                        ]
                    }
                });
            });

            it('should allow dealing 1 damage to chosen character after banishing in a challenge', function () {
                const { context } = contextRef;

                // Doc (S=3) challenges Grumpy (W=1) → Grumpy banished (3 >= 1)
                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.grumpySkepticalKnight);

                expect(context.grumpySkepticalKnight).toBeInZone('discard');

                // Yzma's trigger fires - choose Elsa to take 1 damage
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen.damage).toBe(1);
            });

            it('should allow choosing no target', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.grumpySkepticalKnight);

                expect(context.grumpySkepticalKnight).toBeInZone('discard');

                context.player1.clickPrompt('Choose nothing');

                expect(context.elsaSnowQueen.damage).toBe(0);
            });
        });

        describe('when the challenge does not banish the opposing character', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['yzma_unjustly treated', 'doc_bold knight']
                    },
                    player2: {
                        character: [{ card: 'yzma_scary beyond all reason', exerted: true }]
                    }
                });
            });

            it('should not trigger when no character is banished', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                // Doc (S=3) challenges Yzma Scary (W=4) → Yzma survives (3 < 4), no trigger
                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.yzmaScaryBeyondAllReason);

                // No trigger - no 1 damage prompt
                expect(context.player1.hand.length).toBe(initialHandSize);
                expect(context.yzmaScaryBeyondAllReason).toBeInZone('character');
            });
        });
    });
});
