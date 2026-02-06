describe('Lilo Bundled Up', function() {
    integration(function(contextRef) {
        describe('[EXTRA LAYERS] - During each opponent\'s turn, the first time this character would take damage, she takes no damage instead', function() {
            describe('when opponent plays Malicious, Mean, and Scary', function() {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['malicious, mean, and scary'],
                            deck: ['basil_practiced detective']
                        },
                        player2: {
                            character: ['lilo_bundled up']
                        }
                    });
                });

                it('should allow Lilo to prevent damage from damage counters (first time during opponent\'s turn)', function () {
                    const { context } = contextRef;

                    expect(context.liloBundledUp.damage).toBe(0);

                    // Player 1 (opponent) plays Malicious, Mean, and Scary
                    context.player1.clickCard(context.maliciousMeanAndScary);
                    context.player1.clickPrompt('Play Malicious, Mean, and Scary');

                    // Player 2 (Lilo's owner) gets prompt to use [EXTRA LAYERS] - use it to prevent damage
                    const player2Buttons = context.player2.currentPrompt()?.buttons?.map((b) => b.text) || [];
                    const preventButton = player2Buttons.find((t) => t?.includes('prevent') || t?.includes('EXTRA LAYERS'));
                    if (preventButton) {
                        context.player2.clickPrompt(preventButton);
                    }

                    // Lilo should have no damage (prevented by ability)
                    expect(context.liloBundledUp.damage).toBe(0);
                });
            });
        });
    });
});
