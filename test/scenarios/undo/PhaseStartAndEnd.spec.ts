
import { PhaseName, WildcardZoneName } from '../../../server/game/core/Constants';
import type { ICharacterCard } from '../../../server/game/core/card/propertyMixins/CharacterProperties';

describe('PhaseStartAndEnd — phase-boundary rollback', function () {
    undoIntegration(function (contextRef) {
        // -------------------------------------------------------------------------
        // Block 1: phaseOffset:0 rollback to start-of-Ready (round 2)
        // -------------------------------------------------------------------------
        describe('phaseOffset:0 rollback to start-of-Ready restores exerted characters', function () {
            undoIt('characters exerted during action phase are re-readied after rollback to start of Ready phase', function () {
                return contextRef
                    .setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['captain hook_forceful duelist'],
                            inkwell: 3,
                            deck: [
                                'doc_bold knight',
                                'gaston_arrogant hunter',
                                'robin hood_archery contestant',
                                'captain hook_forceful duelist',
                                'doc_bold knight'
                            ]
                        },
                        player2: {
                            deck: [
                                'captain hook_forceful duelist',
                                'doc_bold knight',
                                'gaston_arrogant hunter',
                                'robin hood_archery contestant',
                                'captain hook_forceful duelist'
                            ]
                        }
                    })
                    .then(function () {
                        const { context } = contextRef;
                        const hook = () =>
                            context.player1.findCardByName(
                                'captain hook_forceful duelist',
                                WildcardZoneName.Any
                            ) as ICharacterCard;

                        const loreBeforeQuest = context.player1.lore;

                        context.player1.clickCard('captain hook_forceful duelist');
                        context.player1.clickPrompt('Quest');

                        expect(hook().exerted).toBeTrue();
                        expect(context.player1.lore).toBeGreaterThan(loreBeforeQuest);

                        context.player1.passAction();
                        context.player2.passAction();

                        expect(context.game.roundNumber).toBe(2);

                        const result = contextRef.snapshot.rollbackToSnapshot({
                            type: 'phase',
                            phaseName: PhaseName.Ready,
                            phaseOffset: 0
                        });
                        expect(result).toBeTrue();

                        const hookAfter = hook();
                        expect(hookAfter.exerted).toBeFalse();
                    });
            });
        });

        // -------------------------------------------------------------------------
        // Block 2: Rollback to Set phase start
        // -------------------------------------------------------------------------
        describe('rollback to Set phase start re-applies location lore', function () {
            undoIt('lore from a location in play is re-applied after rollback to Set phase start', function () {
                return contextRef
                    .setupTestAsync({
                        phase: 'action',
                        player1: {
                            location: [{ card: 'never land_mermaid lagoon' }],
                            character: ['doc_bold knight'],
                            hand: ['captain hook_forceful duelist'],
                            inkwell: 5,
                            deck: [
                                'doc_bold knight',
                                'gaston_arrogant hunter',
                                'robin hood_archery contestant',
                                'captain hook_forceful duelist',
                                'doc_bold knight'
                            ]
                        },
                        player2: {
                            deck: [
                                'captain hook_forceful duelist',
                                'doc_bold knight',
                                'gaston_arrogant hunter',
                                'robin hood_archery contestant',
                                'captain hook_forceful duelist'
                            ]
                        }
                    })
                    .then(function () {
                        const { context } = contextRef;

                        context.player1.passAction();
                        context.player2.passAction();
                        expect(context.game.roundNumber).toBe(2);

                        const loreAfterSetBeforeAction = context.player1.lore;
                        expect(loreAfterSetBeforeAction).toBe(1);

                        context.player1.clickCard('doc_bold knight');
                        context.player1.clickPrompt('Quest');
                        expect(context.player1.lore).toBeGreaterThan(loreAfterSetBeforeAction);

                        context.player1.clickCard('captain hook_forceful duelist');
                        context.player1.clickPrompt('Play Captain Hook');

                        const rollbackOk = contextRef.snapshot.rollbackToSnapshot({
                            type: 'phase',
                            phaseName: PhaseName.Set
                        });
                        expect(rollbackOk).toBeTrue();

                        expect(context.game.roundNumber).toBe(2);
                        expect(context.player1.lore).toBe(loreAfterSetBeforeAction);
                        expect(context.player1.findCardByName('captain hook_forceful duelist', WildcardZoneName.Any)).toBeInZone('hand');
                    });
            });
        });

        // -------------------------------------------------------------------------
        // Block 3: Rollback to Draw phase start
        // -------------------------------------------------------------------------
        describe('rollback to Draw phase start returns drawn card to deck', function () {
            undoIt('drawn card returns to deck after rollback to start of Draw phase', function () {
                return contextRef
                    .setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['captain hook_forceful duelist'],
                            inkwell: 5,
                            deck: [
                                'doc_bold knight',
                                'gaston_arrogant hunter',
                                'robin hood_archery contestant',
                                'mulan_elite archer',
                                'doc_bold knight'
                            ]
                        },
                        player2: {
                            deck: [
                                'captain hook_forceful duelist',
                                'doc_bold knight',
                                'gaston_arrogant hunter',
                                'robin hood_archery contestant',
                                'captain hook_forceful duelist'
                            ]
                        }
                    })
                    .then(function () {
                        const { context } = contextRef;

                        context.player1.passAction();
                        context.player2.passAction();
                        expect(context.game.roundNumber).toBe(2);

                        const hookCard = context.player1.findCardByName(
                            'captain hook_forceful duelist',
                            WildcardZoneName.Any
                        );
                        const drawnFromDeck = context.player1.hand.find(
                            (c) => c.internalName !== 'captain hook_forceful duelist'
                        );
                        expect(drawnFromDeck).toBeDefined();
                        const drawnInternal = drawnFromDeck.internalName;

                        const deckSizeAfterDraw = context.player1.deck.length;

                        context.player1.clickCard(hookCard);
                        context.player1.clickPrompt('Play Captain Hook');

                        expect(context.player1.hand.some((c) => c.internalName === drawnInternal)).toBeTrue();
                        expect(context.player1.deck.length).toBe(deckSizeAfterDraw);

                        const rollbackOk = contextRef.snapshot.rollbackToSnapshot({
                            type: 'phase',
                            phaseName: PhaseName.Draw
                        });
                        expect(rollbackOk).toBeTrue();

                        expect(context.game.roundNumber).toBe(2);
                        expect(context.player1.deck.some((c) => c.internalName === drawnInternal)).toBeTrue();
                        expect(context.player1.findCardByName('captain hook_forceful duelist', WildcardZoneName.Any)).toBeInZone(
                            'hand'
                        );
                    });
            });
        });

        // -------------------------------------------------------------------------
        // Block 4: Quick rollback chain across Ready→Action boundary
        // -------------------------------------------------------------------------
        describe('quick rollback chain across Ready→Action boundary', function () {
            undoIt('sequential quick rollbacks from Ready phase reach back to Action phase', function () {
                return contextRef
                    .setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['captain hook_forceful duelist'],
                            inkwell: 5,
                            deck: [
                                'doc_bold knight',
                                'gaston_arrogant hunter',
                                'robin hood_archery contestant',
                                'captain hook_forceful duelist',
                                'doc_bold knight'
                            ]
                        },
                        player2: {
                            deck: [
                                'captain hook_forceful duelist',
                                'doc_bold knight',
                                'gaston_arrogant hunter',
                                'robin hood_archery contestant',
                                'captain hook_forceful duelist'
                            ]
                        }
                    })
                    .then(function () {
                        const { context } = contextRef;

                        context.player1.passAction();
                        context.player2.passAction();
                        expect(context.game.roundNumber).toBe(2);
                        expect(context.game.currentPhase).toBe(PhaseName.Action);

                        expect(contextRef.snapshot.hasAvailableQuickSnapshot(context.player1Object.id)).toBeTrue();

                        context.player1.clickCard('captain hook_forceful duelist');
                        context.player1.clickPrompt('Play Captain Hook');
                        expect(context.player1.findCardByName('captain hook_forceful duelist', WildcardZoneName.Any)).toBeInZone('character');

                        expect(contextRef.snapshot.hasAvailableQuickSnapshot(context.player1Object.id)).toBeTrue();
                        contextRef.snapshot.quickRollback(context.player1Object.id);
                        expect(context.player1.findCardByName('captain hook_forceful duelist', WildcardZoneName.Any)).toBeInZone('hand');

                        expect(contextRef.snapshot.hasAvailableQuickSnapshot(context.player1Object.id)).toBeTrue();
                        contextRef.snapshot.quickRollback(context.player1Object.id);

                        expect(context.game.currentPhase).toBe(PhaseName.Action);
                        expect(context.player1.findCardByName('captain hook_forceful duelist', WildcardZoneName.Any)).toBeInZone('hand');
                    });
            });
        });

        // -------------------------------------------------------------------------
        // Block 5: "at-start-of-your-turn" trigger re-fires after rollback
        // -------------------------------------------------------------------------
        describe('at-start-of-your-turn trigger re-fires after rollback to before trigger', function () {
            undoIt('start-of-turn trigger re-fires on replay after rollback to pre-trigger snapshot', function () {
                return contextRef
                    .setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: [{ card: 'pluto_determined defender', damage: 4 }]
                        },
                        player2: {
                            deck: [
                                'doc_bold knight',
                                'gaston_arrogant hunter',
                                'robin hood_archery contestant',
                                'captain hook_forceful duelist',
                                'doc_bold knight'
                            ]
                        }
                    })
                    .then(function () {
                        const { context } = contextRef;
                        const pluto = () =>
                            context.player1.findCardByName(
                                'pluto_determined defender',
                                WildcardZoneName.Any
                            ) as ICharacterCard;

                        expect(pluto().damage).toBe(4);
                        const snapshotId = contextRef.snapshot.takeManualSnapshot(context.player1Object);

                        context.player1.passAction();
                        context.player2.passAction();

                        expect(context.game.roundNumber).toBe(2);
                        expect(pluto().damage).toBe(4);

                        expect(context.player1).toBeAbleToSelectExactly([pluto()]);
                        context.player1.setDistributeHealingPromptState(
                            new Map([
                                [pluto(), 3]
                            ])
                        );
                        expect(pluto().damage).toBe(1);

                        const rolledBack = contextRef.snapshot.rollbackToSnapshot({
                            type: 'manual',
                            playerId: context.player1Object.id,
                            snapshotId
                        });
                        expect(rolledBack).toBeTrue();
                        expect(context.game.roundNumber).toBe(1);
                        expect(pluto().damage).toBe(4);

                        context.player1.passAction();
                        context.player2.passAction();

                        expect(context.game.roundNumber).toBe(2);
                        expect(pluto().damage).toBe(4);
                        expect(context.player1).toBeAbleToSelectExactly([pluto()]);
                        context.player1.setDistributeHealingPromptState(
                            new Map([
                                [pluto(), 3]
                            ])
                        );
                        expect(pluto().damage).toBe(1);
                    });
            });
        });

        // -------------------------------------------------------------------------
        // Block 6: "at-end-of-your-turn" lasting effect restoration
        // Lost in the Woods: all opposing characters get -2 strength
        // until start of your next turn (cardLastingEffectUntilStartOfNextTurn).
        // -------------------------------------------------------------------------
        describe('lost in the woods lasting effect is cleared after rollback to before song was played', function () {
            undoIt('strength debuff from Lost in the Woods is reversed after rollback to pre-song snapshot', function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['lost in the woods'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['captain hook_forceful duelist']
                    }
                }).then(function () {
                    const { context } = contextRef;

                    const hook = context.player2.findCardByName(
                        'captain hook_forceful duelist',
                        WildcardZoneName.Any
                    ) as ICharacterCard;
                    const hookStrengthBefore = hook.getStrength();

                    const snapshotId = contextRef.snapshot.takeManualSnapshot(context.player1Object);

                    context.player1.clickCard('lost in the woods');
                    context.player1.clickPrompt('Play Lost in the Woods');

                    expect(hook.getStrength()).toBeLessThan(hookStrengthBefore);

                    const result = contextRef.snapshot.rollbackToSnapshot({
                        type: 'manual',
                        playerId: context.player1Object.id,
                        snapshotId
                    });
                    expect(result).toBeTrue();

                    const hookAfter = context.player2.findCardByName(
                        'captain hook_forceful duelist',
                        WildcardZoneName.Any
                    ) as ICharacterCard;
                    expect(hookAfter.getStrength()).toBe(hookStrengthBefore);
                    expect(context.player1.findCardByName('lost in the woods', WildcardZoneName.Any)).toBeInZone('hand');
                });
            });
        });

        // -------------------------------------------------------------------------
        // Block 7: Bodyguard forces opponent re-target; rollback before resolution
        // -------------------------------------------------------------------------
        describe('Bodyguard forces opponent re-target; rollback before resolution clears prompt', function () {
            undoIt('rollback while challenge targeting is open clears the challenge prompt', function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['goofy_musketeer', 'doc_bold knight'],
                        inkwell: 3
                    },
                    player2: {
                        character: ['namaari_morning mist'],
                        inkwell: 5
                    }
                }).then(function () {
                    const { context } = contextRef;

                    context.player1.passAction();

                    context.player2.clickCard(context.namaariMorningMist);
                    expect(context.player2).toHaveEnabledPromptButtons(['Challenge', 'Quest', 'Cancel']);
                    context.player2.clickPrompt('Challenge');
                    expect(context.player2).toBeAbleToSelectExactly([
                        context.player1.findCardByName('goofy_musketeer', WildcardZoneName.Any) as ICharacterCard
                    ]);

                    const snapshotId = contextRef.snapshot.takeManualSnapshot(context.player2Object);
                    const rolledBack = contextRef.snapshot.rollbackToSnapshot({
                        type: 'manual',
                        playerId: context.player2Object.id,
                        snapshotId
                    });
                    expect(rolledBack).toBeTrue();

                    const namaari = context.player2.findCardByName(
                        'namaari_morning mist',
                        WildcardZoneName.Any
                    ) as ICharacterCard;
                    expect(namaari.exerted).toBeFalse();
                    expect(context.player2.currentPrompt().promptTitle).not.toContain('Challenge');
                });
            });
        });

        // -------------------------------------------------------------------------
        // Block 8: Opponent-prompt effect; rollback after opponent answers
        // Sudden Chill: manual snapshot on P2 after the discard prompt opens; rolling back
        // rewinds the whole play so the song returns to P1's hand and Elsa returns to P2's hand.
        // -------------------------------------------------------------------------
        describe('opponent-prompt effect; rollback after opponent answers restores consistency', function () {
            undoIt('rollback after opponent discards restores Elsa to hand and rewinds the song to P1 hand', function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['sudden chill'],
                        inkwell: 3
                    },
                    player2: {
                        hand: ['elsa_snow queen', 'pete_born to cheat']
                    }
                }).then(function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.suddenChill);
                    context.player1.clickPrompt('Play Sudden Chill');

                    expect(context.player2).toBeAbleToSelectExactly([context.elsaSnowQueen, context.peteBornToCheat]);
                    expect(context.player1.findCardByName('sudden chill', WildcardZoneName.Any)).toBeInZone('discard');

                    const snapshotId = contextRef.snapshot.takeManualSnapshot(context.player2Object);

                    context.player2.clickCard(context.elsaSnowQueen);

                    const rolledBack = contextRef.snapshot.rollbackToSnapshot({
                        type: 'manual',
                        playerId: context.player2Object.id,
                        snapshotId
                    });
                    expect(rolledBack).toBeTrue();

                    expect(context.elsaSnowQueen).toBeInZone('hand');
                    expect(context.player1.findCardByName('sudden chill', WildcardZoneName.Any)).toBeInZone('hand');
                });
            });
        });

        // -------------------------------------------------------------------------
        // Block 9: Multi-trigger ordering — ≥2 start-of-your-turn triggers on same player
        // -------------------------------------------------------------------------
        describe('multi-trigger ordering: ≥2 at-start-of-your-turn triggers on same active player', function () {
            undoIt('deterministic trigger order is preserved across rollback when ≥2 start-of-turn triggers are present', function () {
                return contextRef
                    .setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['pacha_emperor\'s guide'],
                            item: ['plate armor'],
                            location: ['merlin\'s cottage_the wizard\'s home'],
                            lore: 0,
                            deck: [
                                'doc_bold knight',
                                'gaston_arrogant hunter',
                                'robin hood_archery contestant',
                                'captain hook_forceful duelist',
                                'doc_bold knight'
                            ]
                        },
                        player2: {
                            deck: [
                                'captain hook_forceful duelist',
                                'doc_bold knight',
                                'gaston_arrogant hunter',
                                'robin hood_archery contestant',
                                'captain hook_forceful duelist'
                            ]
                        }
                    })
                    .then(function () {
                        const { context } = contextRef;

                        const snapshotId = contextRef.snapshot.takeManualSnapshot(context.player1Object);

                        context.player1.passAction();
                        context.player2.passAction();

                        context.player1.clickPrompt(
                            '[HELPFUL SUPPLIES] At the start of your turn, if you have an item in play, gain 1 lore.'
                        );

                        const loreAfterFirstPass = context.player1.lore;
                        expect(loreAfterFirstPass).toBe(2);

                        const rolledBack = contextRef.snapshot.rollbackToSnapshot({
                            type: 'manual',
                            playerId: context.player1Object.id,
                            snapshotId
                        });
                        expect(rolledBack).toBeTrue();
                        expect(context.player1.lore).toBe(0);

                        context.player1.passAction();
                        context.player2.passAction();

                        context.player1.clickPrompt(
                            '[HELPFUL SUPPLIES] At the start of your turn, if you have an item in play, gain 1 lore.'
                        );

                        expect(context.player1.lore).toBe(loreAfterFirstPass);
                    });
            });
        });
    });
});
