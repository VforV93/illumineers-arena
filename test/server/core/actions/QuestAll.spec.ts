describe('QuestAll action', function () {
    integration(function (contextRef) {
        // -----------------------------------------------------------------------
        // Suite 1: Quest All button state
        // -----------------------------------------------------------------------
        describe('Quest All button state', function () {
            describe('when there is one dry character in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['elsa_snow queen']
                        },
                        player2: {
                            character: []
                        }
                    });
                });

                it('should include an enabled Quest All button', function () {
                    const { context } = contextRef;
                    const button = context.player1.currentPrompt().buttons.find((b) => b.arg === 'questAll');
                    expect(button).toBeDefined();
                    expect(button.disabled).toBe(false);
                });
            });

            describe('when the only character is exerted', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: [{ card: 'elsa_snow queen', exerted: true }]
                        },
                        player2: {
                            character: []
                        }
                    });
                });

                it('should include a disabled Quest All button', function () {
                    const { context } = contextRef;
                    const button = context.player1.currentPrompt().buttons.find((b) => b.arg === 'questAll');
                    expect(button).toBeDefined();
                    expect(button.disabled).toBe(true);
                });
            });
        });

        // -----------------------------------------------------------------------
        // Suite 2: Single character quests
        // -----------------------------------------------------------------------
        describe('when a single dry character is in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['elsa_snow queen']
                    },
                    player2: {
                        character: []
                    }
                });
            });

            it('should quest the character and gain its lore', function () {
                const { context } = contextRef;

                context.player1.questAll();

                expect(context.elsaSnowQueen.exerted).toBe(true);
                expect(context.player1.lore).toBe(1);
            });
        });

        // -----------------------------------------------------------------------
        // Suite 3: Multiple characters all quest
        // -----------------------------------------------------------------------
        describe('when two dry characters are in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['elsa_snow queen', 'doc_bold knight']
                    },
                    player2: {
                        character: []
                    }
                });
            });

            it('should quest both characters and gain combined lore', function () {
                const { context } = contextRef;

                const lorePerElsa = context.elsaSnowQueen.getQuestValue();
                const lorePerDoc = context.docBoldKnight.getQuestValue();

                context.player1.questAll();

                expect(context.elsaSnowQueen.exerted).toBe(true);
                expect(context.docBoldKnight.exerted).toBe(true);
                expect(context.player1.lore).toBe(lorePerElsa + lorePerDoc);
            });
        });

        // -----------------------------------------------------------------------
        // Suite 4: Optional trigger resolves before next character (Genie + Elsa)
        // -----------------------------------------------------------------------
        describe('optional trigger pauses for player input before continuing quest all (Genie + Elsa)', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['genie_supportive friend', 'elsa_snow queen'],
                        deck: ['doc_bold knight', 'basil_practiced detective', 'captain hook_forceful duelist']
                    },
                    player2: {
                        character: []
                    }
                });
            });

            it('should pause for THREE WISHES trigger, then quest Elsa when Trigger is clicked', function () {
                const { context } = contextRef;

                context.player1.questAll();

                // Genie quests first; THREE WISHES optional trigger appears
                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);

                // Click Trigger — Genie shuffles to deck, player draws 3
                context.player1.clickPrompt('Trigger');

                // Elsa should auto-quest afterwards
                expect(context.elsaSnowQueen.exerted).toBe(true);
                // Genie is in deck (shuffled) so lore from Genie (1) + Elsa (1) = 2
                expect(context.player1.lore).toBe(2);
            });

            it('should pause for THREE WISHES trigger, then quest Elsa when Pass is clicked', function () {
                const { context } = contextRef;

                context.player1.questAll();

                // Genie quests first; THREE WISHES optional trigger appears
                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);

                // Click Pass — Genie stays, no draw
                context.player1.clickPrompt('Pass');

                // Elsa should auto-quest afterwards
                expect(context.elsaSnowQueen.exerted).toBe(true);
                // Genie (1) + Elsa (1) = 2 total lore
                expect(context.player1.lore).toBe(2);
            });
        });

        // -----------------------------------------------------------------------
        // Suite 5: Required trigger pauses and resumes (Judy Hopps + Elsa)
        // -----------------------------------------------------------------------
        describe('required trigger pauses quest all until resolved (Judy Hopps + Elsa)', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['judy hopps_uncovering clues', 'elsa_snow queen'],
                        deck: ['basil_practiced detective', 'doc_bold knight', 'captain hook_forceful duelist']
                    },
                    player2: {
                        character: []
                    }
                });
            });

            it('should pause for THOROUGH INVESTIGATION display prompt, then quest Elsa after Take nothing', function () {
                const { context } = contextRef;

                context.player1.questAll();

                // Judy quests first; THOROUGH INVESTIGATION display prompt appears
                expect(context.player1).toHaveEnabledPromptButton('Take nothing');

                // Dismiss without taking a card
                context.player1.clickPrompt('Take nothing');

                // orderRemainingCards: true on deckSearch means all 3 remaining cards
                // trigger an ordering prompt before the pipeline can continue
                context.player1.chooseCardOrder();

                // Elsa should auto-quest afterwards
                expect(context.elsaSnowQueen.exerted).toBe(true);
                // Judy (1) + Elsa (1) = 2 total lore
                expect(context.player1.lore).toBe(2);
            });
        });

        // -----------------------------------------------------------------------
        // Suite 6: Reckless character excluded (Gaston + Elsa)
        // -----------------------------------------------------------------------
        describe('when a Reckless character and a normal character are in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['gaston_arrogant hunter', 'elsa_snow queen']
                    },
                    player2: {
                        character: [{ card: 'doc_bold knight', exerted: true }]
                    }
                });
            });

            it('should quest only the non-Reckless character and leave Gaston ready', function () {
                const { context } = contextRef;

                context.player1.questAll();

                // Elsa quests; Gaston cannot quest (Reckless)
                expect(context.elsaSnowQueen.exerted).toBe(true);
                expect(context.gastonArrogantHunter.exerted).toBe(false);
                expect(context.player1.lore).toBe(1);
            });
        });

        // -----------------------------------------------------------------------
        // Suite 7: No questable characters — button is disabled
        // -----------------------------------------------------------------------
        describe('when all characters are exerted', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            { card: 'elsa_snow queen', exerted: true },
                            { card: 'doc_bold knight', exerted: true }
                        ]
                    },
                    player2: {
                        character: []
                    }
                });
            });

            it('should throw an error because the Quest All button is disabled', function () {
                const { context } = contextRef;

                expect(() => context.player1.questAll()).toThrowError();
            });
        });

        // -----------------------------------------------------------------------
        // Suite 8: Quest All stops when lore threshold is reached mid-chain
        // -----------------------------------------------------------------------
        describe('when player is one lore away from winning and has multiple questable characters', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        lore: 19,
                        character: ['elsa_snow queen', 'doc_bold knight']
                    },
                    player2: {
                        character: []
                    }
                });
            });

            it('should stop questing after the first character wins the game and not continue the chain', function () {
                const { context } = contextRef;

                context.player1.questAll();

                // Player 1 should have exactly 20 lore — only the first quest resolved
                expect(context.player1.lore).toBe(20);
                // One character quested (exerted), the other was never reached
                const exertedCount = [context.elsaSnowQueen, context.docBoldKnight].filter((c) => c.exerted).length;
                expect(exertedCount).toBe(1);
                // The game should be over with player1 as the winner
                expect(context.game.winnerNames).toContain('player1');
            });
        });

        // -----------------------------------------------------------------------
        // Suite 9: Non-active player cannot questAll
        // -----------------------------------------------------------------------
        describe('when the non-active player calls questAll', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['elsa_snow queen']
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should throw an error because player2 does not have priority', function () {
                const { context } = contextRef;

                expect(() => context.player2.questAll()).toThrowError();
            });
        });
    });
});
