describe('Sleepy Deep Sleeper', function () {
    integration(function (contextRef) {
        // =====================================================================
        // [Pleasant Dreams] — when this character is banished, if you have a
        // Seven Dwarfs or Princess character in play, you may draw a card.
        // Sleepy stats: S:1, W:2, L:1, cost:1
        // Subtypes: Storyborn, Ally, Seven_Dwarfs
        // =====================================================================

        describe('[Pleasant Dreams] - can draw a card when banished with a Seven Dwarfs character in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            { card: 'sleepy_deep sleeper', exerted: true },
                            'doc_bold knight'  // Seven Dwarfs character
                        ],
                        deck: ['elsa_snow queen']
                    },
                    player2: {
                        character: ['basil_practiced detective']  // S:2 — will banish Sleepy (W:2)
                    }
                });
            });

            it('should offer to draw a card when banished while a Seven Dwarfs character is in play', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.passAction();

                // Basil (S:2) challenges Sleepy (W:2) — Sleepy banished
                context.player2.clickCard(context.basilPracticedDetective);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.sleepyDeepSleeper);

                expect(context.sleepyDeepSleeper).toBeInZone('discard');

                // [Pleasant Dreams] fires — Doc Bold Knight (Seven Dwarfs) is in play
                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Trigger');

                expect(context.player1.hand.length).toBe(initialHandSize + 1);
            });
        });

        describe('[Pleasant Dreams] - can draw a card when banished with a Princess character in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            { card: 'sleepy_deep sleeper', exerted: true },
                            'ariel_adventurous collector'  // Princess character
                        ],
                        deck: ['elsa_snow queen']
                    },
                    player2: {
                        character: ['basil_practiced detective']  // S:2
                    }
                });
            });

            it('should offer to draw a card when banished while a Princess character is in play', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.passAction();

                context.player2.clickCard(context.basilPracticedDetective);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.sleepyDeepSleeper);

                expect(context.sleepyDeepSleeper).toBeInZone('discard');

                // [Pleasant Dreams] fires — Ariel (Princess) is in play
                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Trigger');

                expect(context.player1.hand.length).toBe(initialHandSize + 1);
            });
        });

        describe('[Pleasant Dreams] - does NOT offer draw when no Seven Dwarfs or Princess in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            { card: 'sleepy_deep sleeper', exerted: true },
                            'pete_games referee'  // not a Seven Dwarfs or Princess
                        ],
                        deck: ['elsa_snow queen']
                    },
                    player2: {
                        character: ['basil_practiced detective']  // S:2
                    }
                });
            });

            it('should not offer draw when no qualifying character is in play', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.passAction();

                context.player2.clickCard(context.basilPracticedDetective);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.sleepyDeepSleeper);

                expect(context.sleepyDeepSleeper).toBeInZone('discard');

                // No Trigger/Pass prompt — condition not met
                expect(context.player1.hand.length).toBe(initialHandSize);
            });
        });

        describe('[Pleasant Dreams] - drawing is optional (player can choose not to draw)', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            { card: 'sleepy_deep sleeper', exerted: true },
                            'doc_bold knight'  // Seven Dwarfs
                        ],
                        deck: ['elsa_snow queen']
                    },
                    player2: {
                        character: ['basil_practiced detective']
                    }
                });
            });

            it('should not draw when the player passes the optional trigger', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.passAction();

                context.player2.clickCard(context.basilPracticedDetective);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.sleepyDeepSleeper);

                expect(context.sleepyDeepSleeper).toBeInZone('discard');

                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Pass');

                // Hand size unchanged — no draw occurred
                expect(context.player1.hand.length).toBe(initialHandSize);
            });
        });
    });
});
