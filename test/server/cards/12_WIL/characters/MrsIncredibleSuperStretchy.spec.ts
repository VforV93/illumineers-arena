describe('Mrs. Incredible Super Stretchy', function () {
    integration(function (contextRef) {
        describe('[Flexible Thinking] - gains Evasive until start of next turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['mrs. incredible_super stretchy'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should gain Evasive when that option is chosen at start of turn', function () {
                const { context } = contextRef;

                // Advance to next turn start
                context.player1.passAction();
                context.player2.passAction();

                // [Flexible Thinking] fires at start of player1's turn
                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Trigger');

                expect(context.player1).toHaveEnabledPromptButtons([
                    'This character gains Evasive until the start of your next turn.',
                    'This character gets +1 <LORE> this turn.'
                ]);
                context.player1.clickPrompt('This character gains Evasive until the start of your next turn.');

                expect(context.mrsIncredibleSuperStretchy.hasSomeKeyword('evasive')).toBeTrue();
            });

            it('should lose Evasive at start of the following turn', function () {
                const { context } = contextRef;

                context.player1.passAction();
                context.player2.passAction();

                context.player1.clickPrompt('Trigger');
                context.player1.clickPrompt('This character gains Evasive until the start of your next turn.');

                expect(context.mrsIncredibleSuperStretchy.hasSomeKeyword('evasive')).toBeTrue();

                // Advance one more full turn
                context.player1.passAction();
                context.player2.passAction();

                // New trigger fires — pass it, and Evasive should be gone
                context.player1.clickPrompt('Pass');

                expect(context.mrsIncredibleSuperStretchy.hasSomeKeyword('evasive')).toBeFalse();
            });
        });

        describe('[Flexible Thinking] - gets +1 lore this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['mrs. incredible_super stretchy'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should get +1 lore this turn when that option is chosen', function () {
                const { context } = contextRef;

                const baseLore = context.mrsIncredibleSuperStretchy.getQuestValue();

                context.player1.passAction();
                context.player2.passAction();

                context.player1.clickPrompt('Trigger');
                context.player1.clickPrompt('This character gets +1 <LORE> this turn.');

                expect(context.mrsIncredibleSuperStretchy.getQuestValue()).toBe(baseLore + 1);
            });

            it('should lose +1 lore at the end of the turn', function () {
                const { context } = contextRef;

                const baseLore = context.mrsIncredibleSuperStretchy.getQuestValue();

                context.player1.passAction();
                context.player2.passAction();

                context.player1.clickPrompt('Trigger');
                context.player1.clickPrompt('This character gets +1 <LORE> this turn.');

                expect(context.mrsIncredibleSuperStretchy.getQuestValue()).toBe(baseLore + 1);

                // Advance to next turn
                context.player1.passAction();
                context.player2.passAction();

                // New trigger fires — pass it
                context.player1.clickPrompt('Pass');

                expect(context.mrsIncredibleSuperStretchy.getQuestValue()).toBe(baseLore);
            });
        });

        describe('[Flexible Thinking] - may pass the ability', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['mrs. incredible_super stretchy'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should not gain any effect when the ability is passed', function () {
                const { context } = contextRef;

                const baseLore = context.mrsIncredibleSuperStretchy.getQuestValue();

                context.player1.passAction();
                context.player2.passAction();

                context.player1.clickPrompt('Pass');

                expect(context.mrsIncredibleSuperStretchy.hasSomeKeyword('evasive')).toBeFalse();
                expect(context.mrsIncredibleSuperStretchy.getQuestValue()).toBe(baseLore);
            });
        });
    });
});
