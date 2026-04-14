describe('Cheshire Cat Inexplicable', function() {
    integration(function(contextRef) {
        describe('Cheshire Cat Inexplicable\'s Boost keyword', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['cheshire cat_inexplicable'],
                        deck: ['basil_practiced detective'],
                        inkwell: 5
                    }
                });
            });

            it('should have the Boost keyword', function () {
                const { context } = contextRef;

                expect(context.cheshireCatInexplicable).toBeInZone('character');
                expect(context.cheshireCatInexplicable.hasSomeKeyword('boost')).toBeTrue();
            });

            it('should be able to use Boost to put a card under Cheshire Cat', function () {
                const { context } = contextRef;

                // Initially no card under Cheshire Cat
                expect(context.cheshireCatInexplicable.hasCardUnder()).toBeFalse();

                // Use Boost ability
                context.player1.clickCard(context.cheshireCatInexplicable);
                expect(context.player1).toHaveEnabledPromptButtons([
                    '[Boost] 2<INK_COST>',
                    'Cancel'
                ]);
                context.player1.clickPrompt('[Boost] 2<INK_COST>');

                // After using Boost, Cheshire Cat should have a card under him
                expect(context.cheshireCatInexplicable.hasCardUnder()).toBeTrue();
            });
        });

        describe('Cheshire Cat Inexplicable\'s ability [IT\'S LOADS OF FUN] when using Boost with no damaged characters', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['cheshire cat_inexplicable'],
                        deck: ['basil_practiced detective'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should not trigger the ability when there are no damaged characters', function () {
                const { context } = contextRef;

                // Use Boost ability
                context.player1.clickCard(context.cheshireCatInexplicable);
                context.player1.clickPrompt('[Boost] 2<INK_COST>');

                // Should not prompt to select a character since none are damaged
                expect(context.cheshireCatInexplicable.hasCardUnder()).toBeTrue();
                expect(context.docBoldKnight.damage).toBe(0);
            });
        });

        describe('Cheshire Cat Inexplicable\'s ability [IT\'S LOADS OF FUN] when using Boost with damaged friendly character', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'cheshire cat_inexplicable',
                            { card: 'stitch_rock star', damage: 3 }
                        ],
                        deck: ['basil_practiced detective'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['ariel_adventurous collector']
                    }
                });
            });

            it('should allow moving damage from damaged friendly character to opposing character', function () {
                const { context } = contextRef;

                expect(context.stitchRockStar.damage).toBe(3);
                expect(context.arielAdventurousCollector.damage).toBe(0);

                // Use Boost ability
                context.player1.clickCard(context.cheshireCatInexplicable);
                context.player1.clickPrompt('[Boost] 2<INK_COST>');

                // Ability triggers automatically and prompts to heal the damaged character
                expect(context.player1).toBeAbleToSelectExactly([context.stitchRockStar]);
                context.player1.setMoveDamagePromptState(new Map([
                    [context.stitchRockStar, 2]
                ]));

                // Should then prompt to select opposing character to move damage to
                expect(context.player1).toBeAbleToSelectExactly([context.arielAdventurousCollector]);
                context.player1.clickCard(context.arielAdventurousCollector);

                // Verify damage was moved
                expect(context.stitchRockStar.damage).toBe(1);  // 3 - 2
                expect(context.arielAdventurousCollector.damage).toBe(2);  // 0 + 2
            });

            it('should allow healing only 1 damage and moving it', function () {
                const { context } = contextRef;

                expect(context.stitchRockStar.damage).toBe(3);
                expect(context.arielAdventurousCollector.damage).toBe(0);

                // Use Boost ability
                context.player1.clickCard(context.cheshireCatInexplicable);
                context.player1.clickPrompt('[Boost] 2<INK_COST>');

                // Ability triggers automatically and prompts to heal
                // Heal only 1 damage
                context.player1.setMoveDamagePromptState(new Map([
                    [context.stitchRockStar, 1]
                ]));

                // Should prompt to select opposing character
                expect(context.player1).toBeAbleToSelectExactly([context.arielAdventurousCollector]);
                context.player1.clickCard(context.arielAdventurousCollector);

                // Verify only 1 damage was moved
                expect(context.stitchRockStar.damage).toBe(2);  // 3 - 1
                expect(context.arielAdventurousCollector.damage).toBe(1);  // 0 + 1
            });
        });

        describe('Cheshire Cat Inexplicable\'s ability [IT\'S LOADS OF FUN] when using Boost with multiple damaged characters', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'cheshire cat_inexplicable',
                            { card: 'elsa_snow queen', damage: 2 },
                            { card: 'mickey mouse_brave little prince', damage: 1 }
                        ],
                        deck: ['basil_practiced detective'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['doc_bold knight', 'ariel_adventurous collector']
                    }
                });
            });

            it('should allow choosing which damaged character to heal from', function () {
                const { context } = contextRef;

                expect(context.elsaSnowQueen.damage).toBe(2);
                expect(context.mickeyMouseBraveLittlePrince.damage).toBe(1);
                expect(context.docBoldKnight.damage).toBe(0);

                // Use Boost ability
                context.player1.clickCard(context.cheshireCatInexplicable);
                context.player1.clickPrompt('[Boost] 2<INK_COST>');

                // Ability triggers automatically and prompts to heal
                // Should be able to select either damaged character
                expect(context.player1).toBeAbleToSelectExactly([
                    context.elsaSnowQueen,
                    context.mickeyMouseBraveLittlePrince
                ]);

                // Choose to heal Mickey Mouse
                context.player1.setMoveDamagePromptState(new Map([
                    [context.mickeyMouseBraveLittlePrince, 1]
                ]));

                // Should prompt to select opposing character
                expect(context.player1).toBeAbleToSelectExactly([
                    context.docBoldKnight,
                    context.arielAdventurousCollector
                ]);
                context.player1.clickCard(context.docBoldKnight);

                // Verify damage was moved from Mickey
                expect(context.mickeyMouseBraveLittlePrince.damage).toBe(0);  // 1 - 1
                expect(context.elsaSnowQueen.damage).toBe(2);  // unchanged
                expect(context.docBoldKnight.damage).toBe(1);  // 0 + 1
            });

            it('should allow choosing which opposing character to move damage to', function () {
                const { context } = contextRef;

                // Use Boost ability
                context.player1.clickCard(context.cheshireCatInexplicable);
                context.player1.clickPrompt('[Boost] 2<INK_COST>');

                // Ability triggers automatically and prompts to heal
                // Heal Elsa
                context.player1.setMoveDamagePromptState(new Map([
                    [context.elsaSnowQueen, 2]
                ]));

                // Should be able to choose which opposing character to damage
                expect(context.player1).toBeAbleToSelectExactly([
                    context.docBoldKnight,
                    context.arielAdventurousCollector
                ]);
                context.player1.clickCard(context.arielAdventurousCollector);

                // Verify damage was moved to Ariel
                expect(context.elsaSnowQueen.damage).toBe(0);  // 2 - 2
                expect(context.arielAdventurousCollector.damage).toBe(2);  // 0 + 2
                expect(context.docBoldKnight.damage).toBe(0);  // unchanged
            });
        });

        describe('Cheshire Cat Inexplicable\'s ability [IT\'S LOADS OF FUN] when using Boost with no opposing characters', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'cheshire cat_inexplicable',
                            { card: 'elsa_snow queen', damage: 3 }
                        ],
                        deck: ['basil_practiced detective'],
                        inkwell: 5
                    },
                    player2: {
                        character: []
                    }
                });
            });

            it('should not trigger the ability when there are no opposing characters to move damage to', function () {
                const { context } = contextRef;

                expect(context.elsaSnowQueen.damage).toBe(3);

                // Use Boost ability
                context.player1.clickCard(context.cheshireCatInexplicable);
                context.player1.clickPrompt('[Boost] 2<INK_COST>');

                // Ability checks for opposing characters, finds none, and does nothing
                // Should be back in action phase
                expect(context.cheshireCatInexplicable.hasCardUnder()).toBeTrue();
                expect(context.elsaSnowQueen.damage).toBe(3);  // unchanged
            });
        });

        describe('Cheshire Cat Inexplicable\'s ability [IT\'S LOADS OF FUN] when using Boost with opposing characters having Ward', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'cheshire cat_inexplicable',
                            { card: 'elsa_snow queen', damage: 1 }
                        ],
                        deck: ['basil_practiced detective'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['alice_savvy sailor']
                    }
                });
            });

            it('should not trigger the ability when all opposing characters have Ward', function () {
                const { context } = contextRef;

                expect(context.elsaSnowQueen.damage).toBe(1);
                expect(context.aliceSavvySailor.damage).toBe(0);
                expect(context.aliceSavvySailor.hasSomeKeyword('ward')).toBeTrue();

                // Use Boost ability
                context.player1.clickCard(context.cheshireCatInexplicable);
                context.player1.clickPrompt('[Boost] 2<INK_COST>');

                expect(context.cheshireCatInexplicable.hasCardUnder()).toBeTrue();
                expect(context.player1).not.toBeAbleToSelect([context.elsaSnowQueen]);

                expect(context.elsaSnowQueen.damage).toBe(1);  // unchanged - damage not removed
                expect(context.aliceSavvySailor.damage).toBe(0);  // unchanged - Ward protected her
            });
        });

        describe('Cheshire Cat Inexplicable\'s ability [IT\'S LOADS OF FUN] when using Boost with Cheshire Cat itself damaged', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            { card: 'cheshire cat_inexplicable', damage: 2 },
                            { card: 'elsa_snow queen', damage: 1 }
                        ],
                        deck: ['basil_practiced detective'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should allow healing Cheshire Cat itself', function () {
                const { context } = contextRef;

                expect(context.cheshireCatInexplicable.damage).toBe(2);
                expect(context.docBoldKnight.damage).toBe(0);

                // Use Boost ability
                context.player1.clickCard(context.cheshireCatInexplicable);
                context.player1.clickPrompt('[Boost] 2<INK_COST>');

                // Ability triggers automatically and prompts to heal
                // Should be able to select Cheshire Cat or Elsa
                expect(context.player1).toBeAbleToSelectExactly([
                    context.cheshireCatInexplicable,
                    context.elsaSnowQueen
                ]);

                // Choose to heal Cheshire Cat itself
                context.player1.setMoveDamagePromptState(new Map([
                    [context.cheshireCatInexplicable, 2]
                ]));

                // Should prompt to select opposing character
                expect(context.player1).toBeAbleToSelectExactly([context.docBoldKnight]);
                context.player1.clickCard(context.docBoldKnight);

                // Verify damage was moved
                expect(context.cheshireCatInexplicable.damage).toBe(0);  // 2 - 2
                expect(context.docBoldKnight.damage).toBe(2);  // 0 + 2
            });
        });

        describe('Cheshire Cat Inexplicable\'s ability [IT\'S LOADS OF FUN] with healing 3 damage', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'cheshire cat_inexplicable',
                            { card: 'pluto_guard dog', damage: 4 }
                        ],
                        deck: ['basil_practiced detective'],
                        inkwell: 5
                    },
                    player2: {
                        character: [{ card: 'ariel_adventurous collector', damage: 1 }]
                    }
                });
            });

            it('should allow healing up to 2 damage at once', function () {
                const { context } = contextRef;

                expect(context.plutoGuardDog.damage).toBe(4);
                expect(context.arielAdventurousCollector.damage).toBe(1);

                // Use Boost ability
                context.player1.clickCard(context.cheshireCatInexplicable);
                context.player1.clickPrompt('[Boost] 2<INK_COST>');

                // Ability triggers automatically and prompts to heal
                // Heal 3 damage
                context.player1.setMoveDamagePromptState(new Map([
                    [context.plutoGuardDog, 2]
                ]));

                // Should prompt to select opposing character
                expect(context.player1).toBeAbleToSelectExactly([context.arielAdventurousCollector]);
                context.player1.clickCard(context.arielAdventurousCollector);

                // Verify 3 damage was moved
                expect(context.plutoGuardDog.damage).toBe(2);  // 4 - 2
                expect(context.arielAdventurousCollector).toBeInZone('discard');
            });
        });

        describe('Cheshire Cat Inexplicable\'s ability [IT\'S LOADS OF FUN] when optional ability is declined', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'cheshire cat_inexplicable',
                            { card: 'elsa_snow queen', damage: 2 }
                        ],
                        deck: ['basil_practiced detective'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should allow declining to move damage by choosing 0', function () {
                const { context } = contextRef;

                expect(context.elsaSnowQueen.damage).toBe(2);
                expect(context.docBoldKnight.damage).toBe(0);

                // Use Boost ability
                context.player1.clickCard(context.cheshireCatInexplicable);
                context.player1.clickPrompt('[Boost] 2<INK_COST>');

                // Ability triggers automatically, decline by choosing 0 healing
                context.player1.setMoveDamagePromptState(new Map());

                // Verify no damage was moved
                expect(context.elsaSnowQueen.damage).toBe(2);  // unchanged
                expect(context.docBoldKnight.damage).toBe(0);  // unchanged
                expect(context.cheshireCatInexplicable.hasCardUnder()).toBeTrue();
            });
        });

        describe('Cheshire Cat Inexplicable\'s ability [IT\'S LOADS OF FUN] when triggered multiple times', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'cheshire cat_inexplicable',
                            { card: 'mulan_imperial soldier', damage: 3 }
                        ],
                        deck: ['basil_practiced detective', 'elsa_snow queen', 'doc_bold knight'],
                        inkwell: 10
                    },
                    player2: {
                        // Willpower 6 so excess moved damage shows as extra counters (would be 4 vs 3)
                        character: ['baymax_armored companion']
                    }
                });
            });

            it('should trigger the ability each time a card is put under Cheshire Cat', function () {
                const { context } = contextRef;

                expect(context.mulanImperialSoldier.damage).toBe(3);
                expect(context.baymaxArmoredCompanion.damage).toBe(0);

                // Use Boost ability first time
                context.player1.clickCard(context.cheshireCatInexplicable);
                context.player1.clickPrompt('[Boost] 2<INK_COST>');

                // Ability triggers automatically and prompts to heal
                // Heal 2 damage
                context.player1.setMoveDamagePromptState(new Map([
                    [context.mulanImperialSoldier, 2]
                ]));
                context.player1.clickCard(context.baymaxArmoredCompanion);

                expect(context.mulanImperialSoldier.damage).toBe(1);  // 3 - 2
                expect(context.baymaxArmoredCompanion.damage).toBe(2);  // 0 + 2

                // Pass action and use Boost again
                context.player1.passAction();
                context.player2.passAction();

                // Use Boost ability second time
                context.player1.clickCard(context.cheshireCatInexplicable);
                context.player1.clickPrompt('[Boost] 2<INK_COST>');

                // Ability triggers automatically again and prompts to heal
                // Request 2 healing but Mulan only has 1 damage — only 1 counter may move to Baymax
                context.player1.setMoveDamagePromptState(new Map([
                    [context.mulanImperialSoldier, 2]
                ]));
                context.player1.clickCard(context.baymaxArmoredCompanion);

                expect(context.mulanImperialSoldier.damage).toBe(0);  // 1 - 1
                expect(context.baymaxArmoredCompanion.damage).toBe(3);  // 2 + 1 (not 2 + 2)
                expect(context.baymaxArmoredCompanion).toBeInZone('character');
            });
        });

        describe('Cheshire Cat Inexplicable same-character exclusion', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['cheshire cat_inexplicable'],
                        deck: ['basil_practiced detective'],
                        inkwell: 5
                    },
                    player2: {
                        character: [{ card: 'doc_bold knight', damage: 2 }]
                    }
                });
            });

            it('should not trigger when the only damaged character is also the only valid destination', function () {
                const { context } = contextRef;

                expect(context.docBoldKnight.damage).toBe(2);

                // Use Boost ability
                context.player1.clickCard(context.cheshireCatInexplicable);
                context.player1.clickPrompt('[Boost] 2<INK_COST>');

                // Ability should NOT trigger because the only damaged character (opponent's)
                // is also the only valid destination — can't move damage to the same card
                expect(context.cheshireCatInexplicable.hasCardUnder()).toBeTrue();
                expect(context.docBoldKnight.damage).toBe(2); // unchanged
            });
        });

        describe('Cheshire Cat Inexplicable destination excludes healed source', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['cheshire cat_inexplicable'],
                        deck: ['basil_practiced detective'],
                        inkwell: 5
                    },
                    player2: {
                        character: [
                            { card: 'doc_bold knight', damage: 2 },
                            'ariel_adventurous collector'
                        ]
                    }
                });
            });

            it('should exclude the healed source from destination options', function () {
                const { context } = contextRef;

                expect(context.docBoldKnight.damage).toBe(2);

                // Use Boost ability
                context.player1.clickCard(context.cheshireCatInexplicable);
                context.player1.clickPrompt('[Boost] 2<INK_COST>');

                // Select opponent's damaged character as source to heal
                context.player1.setMoveDamagePromptState(new Map([
                    [context.docBoldKnight, 1]
                ]));

                // Should only be able to select Ariel (not Doc, the source we just healed)
                expect(context.player1).toBeAbleToSelectExactly([context.arielAdventurousCollector]);
                context.player1.clickCard(context.arielAdventurousCollector);

                expect(context.docBoldKnight.damage).toBe(1); // 2 - 1
                expect(context.arielAdventurousCollector.damage).toBe(1); // 0 + 1
            });
        });
    });
});

