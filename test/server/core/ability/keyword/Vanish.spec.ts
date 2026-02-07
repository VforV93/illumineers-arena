describe('Vanish keyword', function() {
    integration(function(contextRef) {
        describe('when opponent targets Vanish character with action (targetResolver)', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['giant cobra_ghostly serpent'],
                        hand: []
                    },
                    player2: {
                        hand: ['fire the cannons!'],
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should banish Giant Cobra when opponent plays Fire the Cannons! and chooses it as target', function () {
                const { context } = contextRef;

                expect(context.giantCobraGhostlySerpent).toBeInZone('character');
                expect(context.giantCobraGhostlySerpent.hasSomeKeyword('vanish')).toBe(true);

                context.player1.passAction();

                context.player2.clickCard(context.fireTheCannons);
                expect(context.player2).toHaveEnabledPromptButtons([
                    'Play Fire the Cannons!',
                    'Cancel'
                ]);
                context.player2.clickPrompt('Play Fire the Cannons!');

                expect(context.player2).toBeAbleToSelect(context.giantCobraGhostlySerpent);
                expect(context.player2).toBeAbleToSelect(context.elsaSnowQueen);
                context.player2.clickCard(context.giantCobraGhostlySerpent);

                expect(context.giantCobraGhostlySerpent).toBeInZone('discard');
            });

            it('should not banish Giant Cobra when opponent targets a different character', function () {
                const { context } = contextRef;

                context.player1.passAction();

                context.player2.clickCard(context.fireTheCannons);
                context.player2.clickPrompt('Play Fire the Cannons!');
                context.player2.clickCard(context.elsaSnowQueen);

                expect(context.giantCobraGhostlySerpent).toBeInZone('character');
                expect(context.elsaSnowQueen.damage).toBe(2);
            });
        });

        describe('when opponent targets Vanish character with action (Everybody\'s Got a Weakness)', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['giant cobra_ghostly serpent'],
                        hand: []
                    },
                    player2: {
                        hand: ['everybody\'s got a weakness'],
                        character: [{ card: 'elsa_snow queen', damage: 1 }]  // has damaged character so condition is true
                    }
                });
            });

            it('should banish Giant Cobra when opponent plays Everybody\'s Got a Weakness and chooses it as target', function () {
                const { context } = contextRef;

                expect(context.giantCobraGhostlySerpent).toBeInZone('character');
                expect(context.giantCobraGhostlySerpent.hasSomeKeyword('vanish')).toBe(true);

                context.player1.passAction();

                context.player2.clickCard(context.everybodysGotAWeakness);
                context.player2.clickPrompt('Play Everybody\'s Got a Weakness');

                // Target is opposing character only (controller: Opponent), so only Giant Cobra is selectable
                expect(context.player2).toBeAbleToSelect(context.giantCobraGhostlySerpent);
                context.player2.clickCard(context.giantCobraGhostlySerpent);

                // Vanish triggers when targeted; Giant Cobra is banished before damage is moved
                expect(context.giantCobraGhostlySerpent).toBeInZone('discard');
            });
        });

        describe('when opponent targets Vanish character with Most Everyone\'s Mad Here (noAction immediateEffect)', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['giant cobra_ghostly serpent'],
                        hand: []
                    },
                    player2: {
                        hand: ['most everyone\'s mad here'],
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should banish Giant Cobra when opponent plays Most Everyone\'s Mad Here and chooses it as target', function () {
                const { context } = contextRef;

                expect(context.giantCobraGhostlySerpent).toBeInZone('character');

                context.player1.passAction();

                context.player2.clickCard(context.mostEveryonesMadHere);
                context.player2.clickPrompt('Play Most Everyone\'s Mad Here');

                expect(context.player2).toBeAbleToSelect(context.giantCobraGhostlySerpent);
                context.player2.clickCard(context.giantCobraGhostlySerpent);

                // Vanish should trigger when targeted (before the ifYouDo effect)
                expect(context.giantCobraGhostlySerpent).toBeInZone('discard');
            });
        });

        describe('when opponent targets Vanish character with action (chooseModalEffects + selectCard)', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'giant cobra_ghostly serpent', damage: 2 }],
                        hand: []
                    },
                    player2: {
                        hand: ['she\'s your person'],
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should banish Giant Cobra when opponent plays She\'s Your Person and chooses it for healing', function () {
                const { context } = contextRef;

                expect(context.giantCobraGhostlySerpent).toBeInZone('character');
                expect(context.giantCobraGhostlySerpent.damage).toBe(2);

                context.player1.passAction();

                context.player2.clickCard(context.shesYourPerson);
                expect(context.player2).toHaveEnabledPromptButtons([
                    'Play She\'s Your Person',
                    'Cancel'
                ]);
                context.player2.clickPrompt('Play She\'s Your Person');

                expect(context.player2).toHaveEnabledPromptButtons([
                    'Remove up to 3 damage from chosen character',
                    'Remove up to 3 damage from each of your characters with Bodyguard'
                ]);
                context.player2.clickPrompt('Remove up to 3 damage from chosen character');

                expect(context.player2).toBeAbleToSelect(context.giantCobraGhostlySerpent);
                expect(context.player2).toBeAbleToSelect(context.elsaSnowQueen);
                context.player2.clickCard(context.giantCobraGhostlySerpent);

                context.player2.setDistributeHealingPromptState(new Map([
                    [context.giantCobraGhostlySerpent, 2]
                ]));
                expect(context.giantCobraGhostlySerpent).toBeInZone('discard');
            });
        });

        describe('when opponent uses song that affects each opposing character (no target selection)', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['giant cobra_ghostly serpent'],
                        hand: []
                    },
                    player2: {
                        hand: ['malicious, mean, and scary'],
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should NOT banish Giant Cobra when opponent plays Malicious, Mean, and Scary', function () {
                const { context } = contextRef;

                expect(context.giantCobraGhostlySerpent).toBeInZone('character');
                const initialDamage = context.giantCobraGhostlySerpent.damage;

                context.player1.passAction();

                context.player2.clickCard(context.maliciousMeanAndScary);
                expect(context.player2).toHaveEnabledPromptButtons([
                    'Play Malicious, Mean, and Scary',
                    'Ink',
                    'Cancel'
                ]);
                context.player2.clickPrompt('Play Malicious, Mean, and Scary');

                expect(context.giantCobraGhostlySerpent).toBeInZone('character');
                expect(context.giantCobraGhostlySerpent.damage).toBe(initialDamage + 1);
            });
        });

        describe('when opponent targets Vanish character with song (selectCard)', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['giant cobra_ghostly serpent'],
                        hand: []
                    },
                    player2: {
                        hand: ['della\'s moon lullaby'],
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should banish Giant Cobra when opponent plays Della\'s Moon Lullaby and chooses it for -2 STRENGTH', function () {
                const { context } = contextRef;

                expect(context.giantCobraGhostlySerpent).toBeInZone('character');

                context.player1.passAction();

                context.player2.clickCard(context.dellasMoonLullaby);
                context.player2.clickPrompt('Play Della\'s Moon Lullaby');

                context.player2.clickPrompt('Opposing character gets -2<STRENGTH>');

                expect(context.player2).toBeAbleToSelectExactly([context.giantCobraGhostlySerpent]);
                context.player2.clickCard(context.giantCobraGhostlySerpent);

                context.player2.clickPrompt('Draw a card');

                expect(context.giantCobraGhostlySerpent).toBeInZone('discard');
            });
        });

        describe('when you target your own Vanish character', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'giant cobra_ghostly serpent', damage: 1 }],
                        hand: ['she\'s your person', 'fire the cannons!']
                    },
                    player2: {
                        character: []
                    }
                });
            });

            it('should NOT banish Giant Cobra when you target your own character with She\'s Your Person', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.shesYourPerson);
                context.player1.clickPrompt('Play She\'s Your Person');
                context.player1.clickPrompt('Remove up to 3 damage from chosen character');
                context.player1.clickCard(context.giantCobraGhostlySerpent);
                context.player1.setDistributeHealingPromptState(new Map([
                    [context.giantCobraGhostlySerpent, 2]
                ]));

                expect(context.giantCobraGhostlySerpent).toBeInZone('character');
                expect(context.giantCobraGhostlySerpent.damage).toBe(0);
            });

            it('should NOT banish Giant Cobra when you target your own character with Fire the Cannons!', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.fireTheCannons);
                context.player1.clickPrompt('Play Fire the Cannons!');
                context.player1.clickCard(context.giantCobraGhostlySerpent);
                expect(context.giantCobraGhostlySerpent).toBeInZone('character');
            });
        });
    });
});
