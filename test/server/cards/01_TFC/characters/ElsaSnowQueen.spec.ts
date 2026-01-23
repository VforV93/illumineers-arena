describe('Elsa Snow Queen', function() {
    integration(function(contextRef) {
        describe('Elsa Snow Queen\'s `[FREEZE] <EXERT>` ability, exert ready opposing character', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            { card: 'elsa_snow queen' }],
                    },
                    player2: {
                        character: [{ card: 'elsa_the fifth spirit' }]
                    }
                });
            });

            it('should be able to use the ability', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.player1).toHaveEnabledPromptButtons([
                    '[FREEZE] <EXERT> — Exert chosen opposing character.',
                    'Quest',
                    'Cancel'
                ]);

                expect(context.elsaSnowQueen).toBeInZone('character');
                context.player1.clickPrompt('[FREEZE] <EXERT> — Exert chosen opposing character.');
                expect(context.player1).toBeAbleToSelectExactly([context.elsaTheFifthSpirit]);
                context.player1.clickCard(context.elsaTheFifthSpirit);
                expect(context.elsaTheFifthSpirit.exerted).toBe(true);
            });
        });

        describe('Elsa Snow Queen\'s `[FREEZE] <EXERT> - Exert chosen opposing character.` ability, no target', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            { card: 'elsa_snow queen' }],
                    },
                    player2: {
                        character: []  // 'genie_wish fulfilled'
                    }
                });
            });

            it('should be able to use the ability, no effect', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.player1).toHaveEnabledPromptButtons([
                    '[FREEZE] <EXERT> — Exert chosen opposing character.',
                    'Quest',
                    'Cancel'
                ]);

                context.player1.clickPrompt('[FREEZE] <EXERT> — Exert chosen opposing character.');
                expect(context.player1.currentPrompt().menuTitle).toContain('The ability "[FREEZE] <EXERT> — Exert chosen opposing character." will have no effect. Are you sure you want to use it?');
                context.player1.clickPrompt('Use it anyway');
                expect(context.elsaSnowQueen.exerted).toBe(true);
            });
        });
    });
});