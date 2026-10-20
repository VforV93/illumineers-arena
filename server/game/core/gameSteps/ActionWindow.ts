import { UiPrompt } from './prompts/UiPrompt.js';
import type { LegalActivatedAbilityEntry } from './legalActionTypes.js';
import { CardActionType, EffectName, EventName, KeywordName, PhaseName, SnapshotType } from '../Constants.js';
import * as EnumHelpers from '../utils/EnumHelpers.js';
import * as Contract from '../utils/Contract.js';
import type Game from '../Game.js';
import type { Player } from '../Player.js';
import type { Card } from '../card/Card.js';
import type { IPlayerPromptStateProperties } from '../PlayerPromptState.js';
import type { AbilityContext } from '../ability/AbilityContext.js';
import type { CardTargetResolver } from '../ability/abilityTargets/CardTargetResolver.js';
import type { SelectCardSystem } from '../../gameSystems/SelectCardSystem.js';
import type { PlayerOrCardAbility } from '../ability/PlayerOrCardAbility.js';
import type { PlayCardAction } from '../ability/PlayCardAction.js';
import { PromptType, type IButton } from './PromptInterfaces.js';
import { SnapshotTimepoint } from '../snapshot/SnapshotInterfaces.js';

export class ActionWindow extends UiPrompt {
    public static readonly title = 'Action Window';
    public static readonly windowName = 'action';

    private readonly actionNumber: number;
    private readonly activePlayer: Player;
    private readonly prevPlayerPassed: boolean;
    private readonly setPassStatus: (passed: boolean) => boolean;

    private autoQuestCards: Card[] = [];

    public constructor(
        game: Game,
        prevPlayerPassed: boolean,
        setPassStatus: (passed: boolean) => boolean,
        actionNumber: number,
    ) {
        super(game);
        this.prevPlayerPassed = prevPlayerPassed;
        this.setPassStatus = setPassStatus;
        this.actionNumber = actionNumber;

        this.activePlayer = this.game.actionPhaseActivePlayer;

        Contract.assertNotNullLike(this.activePlayer);
    }

    protected override activeCondition(player: Player) {
        return player === this.activePlayer;
    }

    public override onCardClicked(player: Player, card: Card) {
        if (player !== this.activePlayer) {
            return false;
        }

        const legalActions = this.getCardLegalActions(card, this.activePlayer);
        if (legalActions.length === 0) {
            return false;
        }

        // if (legalActions.length === 1) {
        //     const action = legalActions[0];
        //     const requiresConfirmation = action.isActionAbility() && action.requiresConfirmation;
        //     const context = action.createContext(player);
        //     const targetPrompts = action.targetResolvers.some((targetResolver) => targetResolver.getChoosingPlayer(context) === player);
        //     if (!requiresConfirmation || action.getCosts(context).some((cost) => cost.promptsPlayer) || targetPrompts) {
        //         this.resolveAbility(context);
        //         return true;
        //     }
        // }
        this.game.promptWithHandlerMenu(player, {
            activePromptTitle: (EnumHelpers.isPlay(card.zoneName) ? 'Choose an ability:' : 'Play ' + card.titleAndSubtitle + ':'),
            waitingPromptTitle: EnumHelpers.isPlay(card.zoneName) ? 'Waiting for opponent to use ' + card.titleAndSubtitle : 'Waiting for opponent to take an action or pass',
            hideMenuTitle: true,
            source: card,
            // promptType: PromptType.Bag,
            choices: legalActions.map((action) => action.title).concat('Cancel'),
            handlers: legalActions.map((action) => (() => this.resolveAbility(action.createContext(player)))).concat(() => true)
        });
        return true;
    }

    /**
     * Public entry point for resolving an ability that originated outside the normal card-click flow
     * (e.g. a drag-and-drop direct action from the client). Identical to the private resolveAbility path
     * so that the post-resolution step that calls complete() is always queued.
     */
    public resolveDirectAction(context: AbilityContext): void {
        this.resolveAbility(context);
    }

    /** Starts the quest-all chain. Called from handleQuestAll. */
    private initiateQuestAll(cards: Card[]) {
        this.autoQuestCards = cards.slice(); // full array — tryQuestNextCard pops from front
        this.tryQuestNextCard();
    }

    /**
     * Resolves an ability and queues the post-resolution step.
     *
     * @param continueQuestAll - when true the post-resolution step calls
     *   tryQuestNextCard() to advance the quest-all chain.  When false (the
     *   default for every normal card-click / direct-action path) it calls
     *   complete() and defensively clears any stale autoQuestCards so a
     *   mid-chain interruption can never bleed into an unrelated resolution.
     */
    private resolveAbility(context: AbilityContext, continueQuestAll = false) {
        const resolver = this.game.resolveAbility(context);
        this.game.queueSimpleStep(() => {
            if (resolver.resolutionCommitted) {
                this.setPassStatus(false);
                if (continueQuestAll) {
                    this.tryQuestNextCard();
                } else {
                    this.autoQuestCards = [];
                    this.complete();
                }
            }
        }, `Check and pass priority for ${resolver.context.ability}`);
    }

    /**
     * Pops the next card from autoQuestCards and resolves its quest action.
     * Skips cards that can no longer quest (banished, restricted, etc.).
     * Calls complete() when the queue is empty.
     */
    private tryQuestNextCard(): void {
        // Stop the chain if the game has already ended (e.g. a quest crossed the lore threshold).
        if (this.game.winnerNames.length > 0) {
            this.autoQuestCards = [];
            this.complete();
            return;
        }

        while (this.autoQuestCards.length > 0) {
            const card = this.autoQuestCards.shift();
            if (card === undefined) {
                break;
            }
            const questAction = card.getActions().find((a) => a.isQuestAction());
            if (questAction && questAction.meetsRequirements(questAction.createContext(this.activePlayer)) === '') {
                this.resolveAbility(questAction.createContext(this.activePlayer), true);
                return; // more cards pending — do NOT complete the window yet
            }
            // card can no longer quest — skip silently
        }
        this.complete(); // queue exhausted
    }

    /**
     * Returns all in-play characters controlled by the active player
     * that currently have a legal quest action.
     */
    private getQuestableCards(): Card[] {
        return this.game.findAnyCardsInPlay()
            .filter((card) => card.controller === this.activePlayer)
            .filter((card) =>
                this.getCardLegalActions(card, this.activePlayer).some((a) => a.isQuestAction())
            );
    }

    /**
     * Public entry point for the Quest All command.
     * Guards that the requesting player is the active player, collects
     * questable cards, and starts the quest-all chain.
     */
    public handleQuestAll(player: Player): void {
        if (player !== this.activePlayer) {
            return;
        }
        const questableCards = this.getQuestableCards();
        if (questableCards.length === 0) {
            return;
        }
        this.initiateQuestAll(questableCards);
    }

    public override continue() {
        this.checkUpdateSnapshots();

        // TODO: do we need promptedActionWindows?
        if (!this.activePlayer.promptedActionWindows[ActionWindow.windowName]) {
            this.pass();
        }

        const completed = super.continue();

        if (!completed) {
            this.game.currentActionWindow = this;
        } else {
            this.game.currentActionWindow = null;
        }
        return completed;
    }

    /**
     * Called from `continue()` on every action-window pump. Decides whether a new Action
     * snapshot (per player action) and / or a Phase snapshot (when entering the Action phase
     * fresh) should be taken before this prompt resolves.
     *
     * UndoMode.Disabled short-circuits inside SnapshotManager so this is effectively a no-op
     * until Phase G turns undo on.
     */
    private checkUpdateSnapshots() {
        const snapshotManager = this.game.snapshotManager;
        const needsActionSnapshot = snapshotManager.currentSnapshottedAction !== this.actionNumber;
        const needsActionPhaseStartSnapshot =
            snapshotManager.currentSnapshottedPhase !== this.game.currentPhase ||
            snapshotManager.currentSnapshottedRound !== this.game.roundNumber;

        if (needsActionSnapshot) {
            snapshotManager.moveToNextTimepoint(SnapshotTimepoint.Action);
            snapshotManager.takeSnapshot({
                type: SnapshotType.Action,
                playerId: this.activePlayer.id
            });
        }

        if (needsActionPhaseStartSnapshot) {
            snapshotManager.takeSnapshot({
                type: SnapshotType.Phase,
                phaseName: PhaseName.Action
            });
        }
    }

    private stopActionTimer() {
        this.activePlayer.actionTimer.stop();
    }

    public override activePromptInternal(player: Player): IPlayerPromptStateProperties {
        const { passDisabled, overrideActionPromptTitle, hasQuestableCharacters } = this.getSelectableCards();

        const buttons: IButton[] = [
            { text: 'Quest All', arg: 'questAll', disabled: !hasQuestableCharacters },
            { text: 'Pass', arg: 'pass', disabled: passDisabled },
        ];
        if (this.game.manualMode) {
            buttons.unshift({ text: 'Manual Action', arg: 'manual', disabled: passDisabled });
        }
        return {
            menuTitle: overrideActionPromptTitle ?? 'Choose an action',
            hideMenuTitle: true,
            buttons: buttons,
            promptTitle: ActionWindow.title,
            promptUuid: this.uuid,
            promptType: PromptType.ActionWindow,
        };
    }

    public override waitingPrompt() {
        return { menuTitle: 'Waiting for opponent to take an action or pass', hideMenuTitle: true };
    }

    public override menuCommand(player: Player, choice: string, uuid: string) {
        switch (choice) {
            // case 'manual':
            //     this.game.promptForSelect(this.activePlayer, {
            //         source: 'Manual Action',
            //         activePrompt: 'Which ability are you using?',
            //         zone: WildcardZoneName.Any,
            //         controller: RelativePlayer.Self,
            //         cardCondition: (card) => card.isFaceup() || card.canBeSmuggled(),
            //         onSelect: (player, card) => {
            //             this.game.addMessage('{0} uses {1}\'s ability', player, card);
            //             this.setPassStatus(false);
            //             return true;
            //         }
            //     });
            //     return true;

            case 'questAll':
                this.handleQuestAll(player);
                return true;

            case 'pass':
                // Same condition that disables the Pass button: a Reckless character that can challenge or a
                // must-quest character that can quest has to act first.
                if (this.getSelectableCards().passDisabled) {
                    return false;
                }
                this.pass();
                return true;

                /* case 'claimInitiative':
                this.claimInitiative();
                return true; */

            default:
                Contract.fail(`Unknown menu command: ${choice}`);
        }
    }

    public pass(showMessage = true) {
        if (showMessage) {
            this.game.addMessage('{0} passes', this.activePlayer);
        }

        this.game.clientUIProperties.lastPlayedCard = undefined;

        // if (this.prevPlayerPassed) {
        //     // in the (unusual) case that both players pass without claiming initiative, phase ends and initiative stays where it is
        //     this.activePlayer.passedActionPhase = true;
        //     this.activePlayer.opponent.passedActionPhase = true;
        // } else if (this.activePlayer.opponent.passedActionPhase) {
        //     // if opponent already claimed initiative, we're done
        this.activePlayer.passedActionPhase = true;
        // } else {
        this.setPassStatus(true);
        // }

        this.complete();

        // if (!this.activePlayer.opponent) {
        //     this.attemptComplete();
        //     return;
        // }

        // // TODO: is this right? need to investigate for e.g. Leia hero ability
        // if (this.activePlayerConsecutiveActions > 1) {
        //     this.markBonusActionsTaken();
        // }
    }

    public claimInitiative() {
        throw new Error('claim initiative no longer exists');
        // this.game.addMessage('{0} claims initiative and passes', this.activePlayer);
        // this.game.claimInitiative(this.activePlayer);

        // // Calls this.complete()
        // this.pass(false);
    }


    public override complete() {
        this.activePlayer.clearCardLegalActionsMap();
        this.activePlayer.clearCardLegalChallengeTargetsMap();
        this.activePlayer.clearCardLegalSingerTargetsMap();
        this.activePlayer.clearCardLegalMoveToLocationTargetsMap();
        this.activePlayer.clearCardLegalShiftTargetsMap();
        this.activePlayer.clearCardLegalActivatedAbilitiesMap();
        this.activePlayer.opponent.clearCardLegalActionsMap();
        this.activePlayer.opponent.clearCardLegalChallengeTargetsMap();
        this.activePlayer.opponent.clearCardLegalSingerTargetsMap();
        this.activePlayer.opponent.clearCardLegalMoveToLocationTargetsMap();
        this.activePlayer.opponent.clearCardLegalShiftTargetsMap();
        this.activePlayer.opponent.clearCardLegalActivatedAbilitiesMap();

        this.game.emitEvent(EventName.OnActionTaken, null, { player: this.activePlayer });

        // this.teardownBonusActions();
        super.complete();
    }

    /**
     * Computes legal actions and their target lists for each card, then stores them on the active player
     * (and clears the opponent's). Used so the client can show context menus and enable correct drag-and-drop.
     * Accepts the pre-computed legalActionsPerCard map from getSelectableCards() to avoid recomputing.
     */
    private setPlayerLegalActionDetails(legalActionsPerCard: Map<Card, PlayerOrCardAbility[]>) {
        const actionsMap = new Map<string, CardActionType[]>();
        const challengeTargetsMap = new Map<string, string[]>();
        const singerTargetsMap = new Map<string, string[]>();
        const moveToLocationTargetsMap = new Map<string, string[]>();
        const shiftTargetsMap = new Map<string, string[]>();
        const activatedAbilitiesMap = new Map<string, LegalActivatedAbilityEntry[]>();

        for (const [card, legalActions] of legalActionsPerCard) {
            // Deduplicate action types: cards with multiple PlayFromHand actions (e.g. alternate play
            // abilities like Belle's "WHAT A MESS") would produce duplicate 'play' entries. Keep only the
            // first Play in the standard list; extra Play actions are folded into activatedAbilitiesMap
            // so the panel can render them as clickable effect entries.
            const firstPlayAction = legalActions.find((a) => a.getActionType() === CardActionType.Play);
            const alternatePlays = firstPlayAction
                ? legalActions.filter((a) => a.getActionType() === CardActionType.Play && a !== firstPlayAction)
                : [];
            const actionTypes = [...new Set(legalActions.map((action) => action.getActionType()))];
            actionsMap.set(card.uuid, actionTypes);

            const challengeAction = legalActions.find((action) => action.getActionType() === CardActionType.Challenge && action.targetResolvers?.length);
            if (challengeAction) {
                const context = challengeAction.createContext(this.activePlayer);
                const resolver = challengeAction.targetResolvers[0];
                const legalTargets = (resolver as CardTargetResolver).getAllLegalTargets(context);
                challengeTargetsMap.set(card.uuid, legalTargets.map((c) => c.uuid));
            }

            const playWithSingAction = legalActions.find((action) => action.getActionType() === CardActionType.PlayWithSing);
            if (playWithSingAction) {
                const context = playWithSingAction.createContext(this.activePlayer);
                const singerCost = playWithSingAction.getCosts(context).find(
                    (cost) => {
                        const gs = cost && (cost as unknown as { gameSystem?: SelectCardSystem }).gameSystem;
                        return gs && typeof gs.getAllLegalTargets === 'function';
                    }
                );
                const singerSystem = singerCost && (singerCost as unknown as { gameSystem: SelectCardSystem }).gameSystem;
                if (singerSystem) {
                    const legalSingers = singerSystem.getAllLegalTargets(context);
                    singerTargetsMap.set(card.uuid, legalSingers.map((c) => c.uuid));
                }
            }

            const moveToLocationAction = legalActions.find((action) => action.getActionType() === CardActionType.MoveToLocation && action.targetResolvers?.length);
            if (moveToLocationAction) {
                const context = moveToLocationAction.createContext(this.activePlayer);
                const resolver = moveToLocationAction.targetResolvers[0];
                const legalTargets = (resolver as CardTargetResolver).getAllLegalTargets(context);
                moveToLocationTargetsMap.set(card.uuid, legalTargets.map((c) => c.uuid));
            }

            const playWithShiftAction = legalActions.find((action) => action.getActionType() === CardActionType.PlayWithShift && action.targetResolvers?.length);
            if (playWithShiftAction) {
                const context = playWithShiftAction.createContext(this.activePlayer);
                const resolver = playWithShiftAction.targetResolvers[0];
                const legalTargets = (resolver as CardTargetResolver).getAllLegalTargets(context);
                shiftTargetsMap.set(card.uuid, legalTargets.map((c) => c.uuid));
            }

            const activatedActions = legalActions.filter((action) => action.getActionType() === CardActionType.ActivatedAbility);
            const activatedAndAlternate = [...activatedActions, ...alternatePlays];
            if (activatedAndAlternate.length > 0) {
                activatedAbilitiesMap.set(card.uuid, [
                    ...activatedActions.map((a) => ({ abilityUuid: a.uuid, title: a.title })),
                    ...alternatePlays.map((a) => ({ abilityUuid: a.uuid, title: a.title, playType: (a as PlayCardAction).playType ?? null, isAlternatePlay: true as const })),
                ]);
                // Ensure ActivatedAbility is in actionsMap so Card.getSummary() fetches activatedAbilitiesMap.
                // Alternate play actions are stored in activatedAbilitiesMap but their getActionType()
                // returns Play, so ActivatedAbility might not be in the deduplicated set yet.
                if (!actionTypes.includes(CardActionType.ActivatedAbility)) {
                    actionTypes.push(CardActionType.ActivatedAbility);
                    actionsMap.set(card.uuid, actionTypes);
                }
            }
        }

        this.activePlayer.setCardLegalActionsMap(actionsMap);
        this.activePlayer.setCardLegalChallengeTargetsMap(challengeTargetsMap);
        this.activePlayer.setCardLegalSingerTargetsMap(singerTargetsMap);
        this.activePlayer.setCardLegalMoveToLocationTargetsMap(moveToLocationTargetsMap);
        this.activePlayer.setCardLegalShiftTargetsMap(shiftTargetsMap);
        this.activePlayer.setCardLegalActivatedAbilitiesMap(activatedAbilitiesMap);
        this.activePlayer.opponent.clearCardLegalActionsMap();
        this.activePlayer.opponent.clearCardLegalChallengeTargetsMap();
        this.activePlayer.opponent.clearCardLegalSingerTargetsMap();
        this.activePlayer.opponent.clearCardLegalMoveToLocationTargetsMap();
        this.activePlayer.opponent.clearCardLegalShiftTargetsMap();
        this.activePlayer.opponent.clearCardLegalActivatedAbilitiesMap();
    }

    protected override highlightSelectableCards() {
        const { cardsWithLegalActions, legalActionsPerCard } = this.getSelectableCards();
        this.setPlayerLegalActionDetails(legalActionsPerCard);
        this.activePlayer.setSelectableCards(cardsWithLegalActions);
        this.activePlayer.opponent.setSelectableCards([]);
    }

    private getSelectableCards() {
        const cardsInPlay = this.game.findAnyCardsInPlay();
        const cardsUnderInPlay = cardsInPlay.flatMap((card) => {
            return typeof card.getCardsUnder === 'function' ? card.getCardsUnder() : [];
        });
        const allPossibleCards: Card[] = cardsInPlay.concat(
            cardsUnderInPlay,
            this.activePlayer.discardZone.cards,
            this.activePlayer.opponent.discardZone.cards,
            this.activePlayer.inkwellZone.cards,
            this.activePlayer.handZone.cards,
        );

        let overrideActionPromptTitle: string | undefined;
        let recklessCardAction = false;
        let mustQuestCardAction = false;
        let hasQuestableCharacters = false;
        const cardsWithLegalActions: Card[] = [];
        const legalActionsPerCard = new Map<Card, PlayerOrCardAbility[]>();
        for (const card of allPossibleCards) {
            const legalActions = this.getCardLegalActions(card, this.activePlayer);
            if (card.hasSomeKeyword(KeywordName.Reckless) && legalActions.some((action) => action.isAttackAction())) {
                recklessCardAction = true;
            }
            if (card.hasOngoingEffect(EffectName.MustQuest) && legalActions.some((action) => action.isQuestAction())) {
                mustQuestCardAction = true;
            }

            if (
                !hasQuestableCharacters &&
                legalActions.some((action) => action.isQuestAction())
            ) {
                hasQuestableCharacters = true;
            }

            if (legalActions.length > 0) {
                cardsWithLegalActions.push(card);
                legalActionsPerCard.set(card, legalActions);
            }
        }

        const passDisabled = recklessCardAction || mustQuestCardAction;
        return { cardsWithLegalActions, legalActionsPerCard, passDisabled, overrideActionPromptTitle, hasQuestableCharacters };
    }

    // IMPORTANT: the below code is referenced in the debugging guide (docs/debugging-guide.md). If you make changes here, make sure to update that document as well.
    private getCardLegalActions(card: Card, player: Player) {
        const actions = card.getActions();
        const legalActions = actions.filter((action) => action.meetsRequirements(action.createContext(player)) === '');
        return legalActions;
    }

    // markBonusActionsTaken() {
    //     if (this.bonusActions) {
    //         this.bonusActions[this.activePlayer.uuid].actionsTaken = true;
    //     }
    // }

    // attemptComplete() {
    //     if (!this.activePlayer.opponent) {
    //         this.complete();
    //     }

    //     if (!this.checkBonusActions()) {
    //         this.complete();
    //     }
    // }

    // TODO: this "bonus actions" code from L5R is for a case where a card lets a user take extra actions out of sequence.
    // Leaving it here in case we ever have something similar

    // checkBonusActions() {
    //     if (!this.bonusActions) {
    //         if (!this.setupBonusActions()) {
    //             return false;
    //         }
    //     }

    //     const player1 = this.game.initiativePlayer();
    //     const player2 = player1.opponent;

    //     const p1 = this.bonusActions[player1.uuid];
    //     const p2 = this.bonusActions[player2.uuid];

    //     if (p1.actionCount > 0) {
    //         if (!p1.actionsTaken) {
    //             this.game.addMessage('{0} has a bonus action during resolution!', player1);
    //             this.prevPlayerPassed = false;
    //             // Set the current player to player1
    //             if (this.activePlayer !== player1) {
    //                 this.activePlayer = player1;
    //             }
    //             return true;
    //         }
    //     }
    //     if (p2.actionCount > 0) {
    //         if (!p2.actionsTaken) {
    //             this.game.addMessage('{0} has a bonus action during resolution!', player2);
    //             this.prevPlayerPassed = false;
    //             // Set the current player to player2
    //             if (this.activePlayer !== player2) {
    //                 this.activePlayer = player2;
    //             }
    //             return true;
    //         }
    //     }

    //     return false;
    // }

    // setupBonusActions() {
    //     const player1 = this.game.initiativePlayer;
    //     const player2 = player1.opponent;
    //     let p1ActionsPostWindow = player1.sumEffects(EffectName.AdditionalActionAfterWindowCompleted);
    //     let p2ActionsPostWindow = player2.sumEffects(EffectName.AdditionalActionAfterWindowCompleted);

    //     this.bonusActions = {
    //         [player1.uuid]: {
    //             actionCount: p1ActionsPostWindow,
    //             actionsTaken: false
    //         },
    //         [player2.uuid]: {
    //             actionCount: p2ActionsPostWindow,
    //             actionsTaken: false
    //         },
    //     };

    //     return p1ActionsPostWindow + p2ActionsPostWindow > 0;
    // }

    // teardownBonusActions() {
    //     this.bonusActions = undefined;
    // }
}
