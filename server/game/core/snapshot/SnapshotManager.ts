import { PhaseName, SnapshotType } from '../Constants';
import type Game from '../Game';
import { PromptType } from '../gameSteps/PromptInterfaces';
import * as Contract from '../utils/Contract';
import type { MetaSnapshotArray } from './container/MetaSnapshotArray';
import { QuickRollbackPoint } from './container/MetaSnapshotArray';
import type { SnapshotHistoryMap } from './container/SnapshotHistoryMap';
import type { SnapshotMap } from './container/SnapshotMap';
import type { IGameObjectRegistrar } from './GameStateManager';
import { GameStateManager } from './GameStateManager';
import { SnapshotFactory } from './SnapshotFactory';
import type {
    ICanRollBackResult,
    IGetSnapshotSettings,
    IManualSnapshotSettings,
    IRollbackEntryPoint,
    IRollbackResult,
    ISnapshotProperties,
    ISnapshotSettings,
} from './SnapshotInterfaces';
import {
    RollbackEntryPointType,
    RollbackRoundEntryPoint,
    RollbackSetupEntryPoint,
    SnapshotTimepoint,
} from './SnapshotInterfaces';

export enum UndoMode {
    Disabled = 'disabled',
    Request = 'request',
    Free = 'free',
}

/**
 * The "interface" class for managing snapshots in the game.
 * Instantiates all of the snapshot mechanisms and manages them internally.
 *
 * Called by the Game for generating snapshots at key points and storing them for later rollback.
 * Also manages the GameStateManager which is used to manage GameObjects and overall game state.
 */
export class SnapshotManager {
    private static readonly SnapshotLimits = new Map<SnapshotType, number>([
        [SnapshotType.Action, 3],
        [SnapshotType.Phase, 2],
    ]);

    readonly #game: Game;
    private readonly _gameStateManager: GameStateManager;
    protected readonly snapshotFactory: SnapshotFactory;

    protected readonly actionSnapshots: SnapshotHistoryMap<string>;
    protected readonly phaseSnapshots: SnapshotHistoryMap<PhaseName>;
    protected readonly quickSnapshots: Map<string, MetaSnapshotArray>;

    /** Maps each player id to a map of snapshots by snapshot id */
    protected readonly manualSnapshots: Map<string, SnapshotMap<number>>;

    private _gameStepsSinceLastUndo?: number;
    private _undoMode: UndoMode;

    public get currentSnapshotId(): number | null {
        return this.snapshotFactory.currentSnapshotId;
    }

    public get currentSnapshottedAction(): number | null {
        return this.snapshotFactory.currentSnapshottedAction;
    }

    public get currentSnapshottedActivePlayer(): string | null {
        return this.snapshotFactory.currentSnapshottedActivePlayer;
    }

    public get currentSnapshottedPhase(): PhaseName | null {
        return this.snapshotFactory.currentSnapshottedPhase;
    }

    public get currentSnapshottedRound(): number | null {
        return this.snapshotFactory.currentSnapshottedRound;
    }

    public get currentSnapshottedTimepointNumber(): number | null {
        return this.snapshotFactory.currentSnapshottedTimepointNumber;
    }

    public get currentSnapshottedTimepointType(): SnapshotTimepoint | null {
        return this.snapshotFactory.currentSnapshottedTimepointType;
    }

    public get gameStepsSinceLastUndo(): number {
        const stepsSince = this._gameStepsSinceLastUndo;
        if (stepsSince == null) {
            return 0;
        }
        return stepsSince;
    }

    /** Exposes a version of GameStateManager that doesn't have access to rollback functionality */
    public get gameObjectManager(): IGameObjectRegistrar {
        return this._gameStateManager;
    }

    public get undoMode(): UndoMode {
        return this._undoMode;
    }

    public constructor(game: Game, undoMode: UndoMode = UndoMode.Disabled) {
        this.#game = game;
        this._gameStateManager = new GameStateManager(game);
        this.snapshotFactory = new SnapshotFactory(game, this._gameStateManager);

        this._undoMode = undoMode;

        const limits = SnapshotManager.SnapshotLimits;
        const actionLimit = limits.get(SnapshotType.Action);
        const phaseLimit = limits.get(SnapshotType.Phase);
        if (actionLimit == null || phaseLimit == null) {
            throw new Error('SnapshotManager.SnapshotLimits is missing Action or Phase entry');
        }
        this.actionSnapshots = this.snapshotFactory.createSnapshotHistoryMap<string>(actionLimit);
        this.phaseSnapshots = this.snapshotFactory.createSnapshotHistoryMap<PhaseName>(phaseLimit);
        this.manualSnapshots = new Map<string, SnapshotMap<number>>();

        this.quickSnapshots = new Map<string, MetaSnapshotArray>();
    }

    /** Indicates that we're on a new action and that a new action snapshot can be taken */
    public moveToNextTimepoint(timepoint: SnapshotTimepoint) {
        this.#game.resetForNewTimepoint();

        if (this._undoMode === UndoMode.Disabled) {
            // if undo is not enabled, still do explicit GO cleanup to avoid heavy memory usage
            this._gameStateManager.removeUnusedGameObjects();
            return;
        }

        if (timepoint === SnapshotTimepoint.Action) {
            this.snapshotFactory.setNextSnapshotIsSamePlayer(this.#game.actionPhaseActivePlayer.id === this.currentSnapshottedActivePlayer);
        }

        this.snapshotFactory.createSnapshotForCurrentTimepoint(timepoint);

        if (this._gameStepsSinceLastUndo != null) {
            this._gameStepsSinceLastUndo++;
        }
    }

    public takeSnapshot(settings: ISnapshotSettings): number {
        if (this._undoMode === UndoMode.Disabled) {
            return -1;
        }

        switch (settings.type) {
            case SnapshotType.Action: {
                const actionSnapshotNumber = this.actionSnapshots.takeSnapshot(settings.playerId);
                this.addQuickActionSnapshot(settings.playerId);
                return actionSnapshotNumber;
            }
            case SnapshotType.Manual:
                return this.takeManualSnapshot(settings);
            case SnapshotType.Phase: {
                const phaseSnapshotNumber = this.phaseSnapshots.takeSnapshot(settings.phaseName);

                // Post-deal setup snapshot (second Setup phase snapshot) reveals hidden information.
                // Mark it so Request undo mode surfaces QuickUndoAvailableState.RequestUndoAvailable
                // even though draws bypass DrawSystem (SetupPhase.drawStartingHands).
                if (
                    this._undoMode === UndoMode.Request &&
                    settings.phaseName === PhaseName.Setup &&
                    this.#game.currentPhase === PhaseName.Setup &&
                    this.phaseSnapshots.getSnapshotCount(PhaseName.Setup) === 2
                ) {
                    // Quick undo from the mulligan prompt targets the pre-deal snapshot (Previous),
                    // not the post-deal one (Current). Flag both so Request mode applies either way.
                    this.phaseSnapshots.setRequiresConfirmationToRollbackSnapshot(PhaseName.Setup, 0);
                    this.phaseSnapshots.setRequiresConfirmationToRollbackSnapshot(PhaseName.Setup, -1);
                }

                if (this.#game.currentPhase === PhaseName.Ready || this.#game.currentPhase === PhaseName.Setup) {
                    this.addQuickStartOfPhaseSnapshots(this.#game.currentPhase);
                }

                // Freeze the Beginning-phase prompt tracker at start of Action, BEFORE
                // ActionWindow's own prompt opens (which would otherwise flip the live tracker
                // and make every turn look like it had a Beginning-phase prompt).
                if (settings.phaseName === PhaseName.Action && this.#game.currentPhase === PhaseName.Action) {
                    this.#game.freezeBeginningPhasePromptTracking();
                }

                return phaseSnapshotNumber;
            }
            default:
                throw new Error(`Unimplemented snapshot type in takeSnapshot: ${JSON.stringify(settings)}`);
        }
    }

    public setUndoConfirmationRequired(enabled: boolean) {
        this._undoMode = enabled ? UndoMode.Request : UndoMode.Free;
    }

    private addQuickActionSnapshot(playerId: string) {
        Contract.assertNotNullLike(playerId);

        let quickSnapshots = this.quickSnapshots.get(playerId);
        if (!quickSnapshots) {
            quickSnapshots = this.snapshotFactory.createMetaSnapshotArray();
            this.quickSnapshots.set(playerId, quickSnapshots);
        }

        // sanity check
        const actionSnapshotId = this.actionSnapshots.getSnapshotProperties(playerId)?.id;
        Contract.assertTrue(actionSnapshotId === this.currentSnapshotId, `Attempting to make a quick snapshot from an action snapshot, but the latest action snapshot for ${playerId} (${actionSnapshotId}) does not match the active snapshot id (${this.currentSnapshotId}). Make sure that an action snapshot is taken before creating a quick snapshot from it.`);

        quickSnapshots.addSnapshotFromMap(this.actionSnapshots, playerId);
    }

    private addQuickStartOfPhaseSnapshots(phase: PhaseName.Ready | PhaseName.Setup) {
        // sanity check
        const phaseSnapshotId = this.phaseSnapshots.getSnapshotProperties(phase)?.id;
        Contract.assertTrue(phaseSnapshotId === this.currentSnapshotId, `Attempting to make a quick snapshot from a ${phase} snapshot, but the latest ${phase} phase start snapshot (${phaseSnapshotId}) does not match the active snapshot id (${this.currentSnapshotId}). Make sure that a ${phase} phase start snapshot is taken before creating a quick snapshot from it.`);

        // New Beginning phase = new prompt-tracking window for isNoOpStartOfActionRollback.
        if (phase === PhaseName.Ready) {
            this.#game.resetBeginningPhasePromptTracking();
        }

        for (const player of this.#game.getPlayers()) {
            let quickSnapshots = this.quickSnapshots.get(player.id);
            if (!quickSnapshots) {
                quickSnapshots = this.snapshotFactory.createMetaSnapshotArray();
                this.quickSnapshots.set(player.id, quickSnapshots);
            }

            quickSnapshots.addSnapshotFromMap(this.phaseSnapshots, phase);
        }
    }

    public addQuickStartOfActionSnapshot(playerId: string) {
        if (this._undoMode === UndoMode.Disabled) {
            return;
        }

        Contract.assertNotNullLike(playerId);

        // sanity check
        const actionSnapshotId = this.phaseSnapshots.getSnapshotProperties(PhaseName.Action)?.id;
        Contract.assertTrue(actionSnapshotId === this.currentSnapshotId, `Attempting to make a quick snapshot from an action snapshot, but the latest action phase start snapshot (${actionSnapshotId}) does not match the active snapshot id (${this.currentSnapshotId}). Make sure that an action phase start snapshot is taken before creating a quick snapshot from it.`);

        let quickSnapshots = this.quickSnapshots.get(playerId);
        if (!quickSnapshots) {
            quickSnapshots = this.snapshotFactory.createMetaSnapshotArray();
            this.quickSnapshots.set(playerId, quickSnapshots);
        }

        quickSnapshots.addSnapshotFromMap(this.phaseSnapshots, PhaseName.Action);
    }

    private takeManualSnapshot(settings: IManualSnapshotSettings): number {
        let playerSnapshots = this.manualSnapshots.get(settings.playerId);
        if (!playerSnapshots) {
            playerSnapshots = this.snapshotFactory.createSnapshotMap<number>();
            this.manualSnapshots.set(settings.playerId, playerSnapshots);
        }

        const snapshotId = this.snapshotFactory.currentSnapshotId;
        if (snapshotId == null) {
            throw new Error('Attempting to take a manual snapshot but no current action snapshot is set');
        }

        playerSnapshots.takeSnapshot(snapshotId);

        return snapshotId;
    }

    public rollbackTo(settings: IGetSnapshotSettings): IRollbackResult {
        if (
            this._undoMode === UndoMode.Disabled ||
            (this._undoMode === UndoMode.Request && settings.type !== SnapshotType.Quick)
        ) {
            return { success: false };
        }

        return this.rollbackToInternal(settings);
    }

    public buildRollbackHandler(settings: IGetSnapshotSettings): () => IRollbackResult {
        const quickRollbackPoint = settings.type === SnapshotType.Quick ? this.getQuickRollbackPoint(settings.playerId) : null;
        return () => this.rollbackToInternal(settings, quickRollbackPoint);
    }

    private rollbackToInternal(settings: IGetSnapshotSettings, overrideQuickRollbackPoint?: QuickRollbackPoint | null): IRollbackResult {
        Contract.assertFalse(settings.type !== SnapshotType.Quick && overrideQuickRollbackPoint != null, 'overrideQuickRollbackPoint can only be set when rolling back a Quick snapshot');

        const gameWonBeforeRollback = this.#game.winnerNames.length > 0;

        let rolledBackSnapshotIdx: number | null = null;
        switch (settings.type) {
            case SnapshotType.Action:
                rolledBackSnapshotIdx = this.actionSnapshots.rollbackToSnapshot(settings.playerId, this.checkGetOffset(settings.actionOffset));
                break;
            case SnapshotType.Manual:
                rolledBackSnapshotIdx = this.rollbackManualSnapshot(settings);
                break;
            case SnapshotType.Phase:
                rolledBackSnapshotIdx = this.phaseSnapshots.rollbackToSnapshot(settings.phaseName, this.checkGetOffset(settings.phaseOffset));
                break;
            case SnapshotType.Quick: {
                const rollbackPoint = overrideQuickRollbackPoint ?? this.getQuickRollbackPoint(settings.playerId);
                rolledBackSnapshotIdx = this.quickRollback(settings.playerId, rollbackPoint);
                break;
            }
            default:
                throw new Error(`Unimplemented snapshot type in rollbackTo: ${JSON.stringify(settings)}`);
        }

        if (rolledBackSnapshotIdx != null) {
            const gameWonAfterRollback = this.#game.winnerNames.length > 0;

            // Throw out all snapshots after the rollback snapshot.
            this.snapshotFactory.clearNewerSnapshots(rolledBackSnapshotIdx);
            this._gameStepsSinceLastUndo = 0;
            return {
                success: true,
                entryPoint: this.getEntryPointAfterRollback(settings),
                rolledPastGameEnd: gameWonBeforeRollback && !gameWonAfterRollback
            };
        }

        return { success: false };
    }

    public getRollbackInformation(settings: IGetSnapshotSettings): ICanRollBackResult {
        switch (settings.type) {
            case SnapshotType.Action:
                return { requiresConfirmation: this.actionSnapshots.getSnapshotProperties(settings.playerId, this.checkGetOffset(settings.actionOffset))?.requiresConfirmationToRollback ?? true };
            case SnapshotType.Manual:
                return { requiresConfirmation: this.manualSnapshots.get(settings.playerId)?.getSnapshotProperties(settings.snapshotId ?? 0)?.requiresConfirmationToRollback ?? true };
            case SnapshotType.Phase:
                return { requiresConfirmation: this.phaseSnapshots.getSnapshotProperties(settings.phaseName, this.checkGetOffset(settings.phaseOffset))?.requiresConfirmationToRollback ?? true };
            case SnapshotType.Quick:
                return this.getQuickRollbackInformation(settings.playerId);
            default:
                throw new Error(`Unimplemented snapshot type in requiresConfirmationToRollbackTo: ${JSON.stringify(settings)}`);
        }
    }

    private quickRollback(playerId: string, rollbackPoint: QuickRollbackPoint): number | null {
        const quickSnapshots = this.quickSnapshots.get(playerId);
        if (!quickSnapshots) {
            return null;
        }
        const snapshotId = quickSnapshots.rollbackToSnapshot(rollbackPoint);

        if (snapshotId == null) {
            return null;
        }

        return snapshotId;
    }

    /**
     * Returns the snapshot type to do a quick rollback to. Mirrors forceteki's prompt-aware
     * selection, adapted for Lorcana:
     *   - Lorcana has no Ready-phase resource-selection step (forceteki's Regroup-Resource
     *     branch is omitted — locked Q5 collapses Ready/Set/Draw into a single timepoint).
     *   - Mid-action prompt: roll back to start-of-action (Current).
     *   - Stale-snapshot timepoints (StartOfPhase / EndOfPhase / ReadyCards) where no fresh
     *     quick snapshot has been added since the last action: roll back to Current.
     *   - Otherwise: roll back to Previous.
     */
    private getQuickRollbackPoint(playerId: string): QuickRollbackPoint {
        const player = this.#game.getPlayerById(playerId);
        const playerPromptType = player?.promptState?.promptType;

        // If we're mid-action and the active prompt is something other than the action window,
        // roll back to start-of-action.
        if (this.currentSnapshottedTimepointType === SnapshotTimepoint.Action && playerPromptType !== PromptType.ActionWindow) {
            return QuickRollbackPoint.Current;
        }

        // If we're at a step that doesn't normally have a snapshot AND we haven't taken one
        // for this timepoint yet, the previous snapshot is conceptually still "Current".
        const stalePointTimepoints: SnapshotTimepoint[] = [
            SnapshotTimepoint.ReadyCards,
            SnapshotTimepoint.StartOfPhase,
            SnapshotTimepoint.EndOfPhase,
        ];
        const mostRecentQuickId = this.quickSnapshots.get(playerId)?.getMostRecentSnapshotId();
        if (
            this.currentSnapshottedTimepointType != null &&
            stalePointTimepoints.includes(this.currentSnapshottedTimepointType) &&
            mostRecentQuickId != null &&
            this.currentSnapshotId != null &&
            mostRecentQuickId < this.currentSnapshotId
        ) {
            return QuickRollbackPoint.Current;
        }

        return QuickRollbackPoint.Previous;
    }

    private rollbackManualSnapshot(settings: IGetSnapshotSettings & { type: SnapshotType.Manual }): number | null {
        const rolledBackSnapshotIdx = this.manualSnapshots.get(settings.playerId)?.rollbackToSnapshot(settings.snapshotId ?? 0);

        // Null means the snapshot either never existed or was already cleared by a prior rollback
        // (e.g. a phase-snapshot rollback calls clearNewerSnapshots, which removes manual snapshots
        // taken after the rollback point). Returning null lets the caller treat this as
        // { success: false } rather than throwing — mirrors forceteki's graceful-skip behaviour.
        return rolledBackSnapshotIdx ?? null;
    }

    private checkGetOffset(offsetValue: number | undefined) {
        const offset = offsetValue ?? 0;
        Contract.assertTrue(offset < 1, `Snapshot offset must be less than 1, got ${offset}.`);
        return offset;
    }

    private getEntryPointAfterRollback(settings: IGetSnapshotSettings): IRollbackEntryPoint {
        switch (this.currentSnapshottedTimepointType) {
            case SnapshotTimepoint.Mulligan:
            case SnapshotTimepoint.SetupResource:
                return {
                    type: RollbackEntryPointType.Setup,
                    entryPoint: RollbackSetupEntryPoint.WithinSetupPhase,
                };
            case SnapshotTimepoint.Action:
                return {
                    type: RollbackEntryPointType.Round,
                    entryPoint: RollbackRoundEntryPoint.WithinActionPhase,
                };
            case SnapshotTimepoint.ReadyResource:
            case SnapshotTimepoint.ReadyCards:
                return {
                    type: RollbackEntryPointType.Round,
                    entryPoint: RollbackRoundEntryPoint.WithinReadyPhase,
                };
            case SnapshotTimepoint.StartOfPhase:
                switch (this.currentSnapshottedPhase) {
                    case PhaseName.Setup:
                        return {
                            type: RollbackEntryPointType.Setup,
                            entryPoint: RollbackSetupEntryPoint.StartOfSetupPhase,
                        };
                    case PhaseName.Action:
                        return {
                            type: RollbackEntryPointType.Round,
                            entryPoint: RollbackRoundEntryPoint.StartOfActionPhase,
                        };
                    case PhaseName.Ready:
                        return {
                            type: RollbackEntryPointType.Round,
                            entryPoint: RollbackRoundEntryPoint.StartOfReadyPhase,
                        };
                    case PhaseName.Set:
                    case PhaseName.Draw:
                        return {
                            type: RollbackEntryPointType.Round,
                            // Beginning phase = Ready → Set → Draw. We don't have separate
                            // entry-point variants for Set/Draw today — collapsing into Ready
                            // means rolling back to start-of-Set or start-of-Draw will rebuild
                            // the pipeline at start-of-Ready and re-run Ready+Set+Draw to land
                            // in the same state. Functionally correct but slightly less efficient
                            // than per-sub-phase resume. Promote to dedicated entry points if
                            // a card needs precise mid-Beginning-phase rollback semantics.
                            entryPoint: RollbackRoundEntryPoint.StartOfReadyPhase,
                        };
                }
                break;
            case SnapshotTimepoint.EndOfPhase:
                switch (this.currentSnapshottedPhase) {
                    case PhaseName.Setup:
                        throw new Error('Rolling back to end of setup phase is not supported (no currently implemented card has end-of-setup-phase effects)');
                    case PhaseName.Action:
                        return {
                            type: RollbackEntryPointType.Round,
                            entryPoint: RollbackRoundEntryPoint.EndOfActionPhase,
                        };
                    case PhaseName.Ready:
                        throw new Error('Rolling back to end of ready phase is not supported');
                    case PhaseName.Set:
                    case PhaseName.Draw:
                        throw new Error(`Rolling back to end of ${this.currentSnapshottedPhase} phase is not supported`);
                }
                break;
        }
        Contract.fail(`Unimplemented snapshot type: ${JSON.stringify(settings)}`);
    }

    public countAvailableActionSnapshots(playerId: string): number {
        if (this._undoMode !== UndoMode.Free) {
            return 0;
        }

        return this.actionSnapshots.getSnapshotCount(playerId);
    }

    public countAvailableManualSnapshots(playerId: string): number {
        return this.manualSnapshots.get(playerId)?.getSnapshotCount() ?? 0;
    }

    public countAvailablePhaseSnapshots(phaseName: PhaseName.Action | PhaseName.Ready): number {
        if (this._undoMode !== UndoMode.Free) {
            return 0;
        }

        return this.phaseSnapshots.getSnapshotCount(phaseName);
    }

    public hasAvailableQuickSnapshot(playerId: string): boolean {
        const rollbackPoint = this.getQuickRollbackPoint(playerId);
        const snapshotProperties = this.quickSnapshots.get(playerId)?.getSnapshotProperties(rollbackPoint);
        if (!snapshotProperties) {
            return false;
        }

        if (this.isNoOpStartOfActionRollback(rollbackPoint, snapshotProperties)) {
            return false;
        }

        return this.quickSnapshots.get(playerId)?.hasQuickSnapshot(rollbackPoint) ?? false;
    }

    private getQuickRollbackInformation(playerId: string): ICanRollBackResult {
        const rollbackPoint = this.getQuickRollbackPoint(playerId);
        const quickSnapshotProperties = this.quickSnapshots.get(playerId)?.getSnapshotProperties(rollbackPoint);
        const isSameTimepoint = quickSnapshotProperties?.id === this.currentSnapshotId;

        if (!quickSnapshotProperties) {
            return { requiresConfirmation: true, isSameTimepoint };
        }

        if (this.isNoOpStartOfActionRollback(rollbackPoint, quickSnapshotProperties)) {
            return { requiresConfirmation: true, isSameTimepoint };
        }

        if (this.opponentActedSinceLastSnapshot(rollbackPoint, quickSnapshotProperties)) {
            return { requiresConfirmation: true, isSameTimepoint };
        }

        return { requiresConfirmation: quickSnapshotProperties.requiresConfirmationToRollback, isSameTimepoint };
    }

    /**
     * At the start of Action phase (no actions taken yet), the active player's `Previous` quick
     * snapshot resolves to the Beginning-phase `StartOfReady` snapshot when Ready/Set/Draw had no
     * prompted choice (Draw is no longer snapshotted; Set has no quick snapshot; a Ready prompt
     * would have inserted an Action quick snapshot in between). Rolling back replays a fully
     * deterministic Ready → Set → Draw and lands at the same state — surfacing it as
     * `RequestUndoAvailable` confuses players without providing value. Suppress it here.
     *
     * When a Beginning-phase trigger prompted any player (e.g. Donald Duck "Perfect Gentleman"'s
     * onSetPhase optional draw), the rollback IS meaningful — the replay re-fires the trigger and
     * gives the player another shot at the choice — so the frozen flag keeps the undo available.
     */
    private isNoOpStartOfActionRollback(rollbackPoint: QuickRollbackPoint, snapshotProperties: ISnapshotProperties): boolean {
        return (
            this.currentSnapshottedTimepointType === SnapshotTimepoint.StartOfPhase &&
            this.currentSnapshottedPhase === PhaseName.Action &&
            rollbackPoint === QuickRollbackPoint.Previous &&
            snapshotProperties.timepoint === SnapshotTimepoint.StartOfPhase &&
            snapshotProperties.phase === PhaseName.Ready &&
            !this.#game.beginningPhaseHadPrompt
        );
    }

    private opponentActedSinceLastSnapshot(_rollbackPoint: QuickRollbackPoint, snapshotProperties: ISnapshotProperties) {
        if (this.currentSnapshottedTimepointNumber == null) {
            return true;
        }

        const timepointsSinceSnapshot = this.currentSnapshottedTimepointNumber - snapshotProperties.timepointNumber;

        switch (true) {
            case timepointsSinceSnapshot === 0 || timepointsSinceSnapshot === 1:
                return false;
            case timepointsSinceSnapshot === 2:
                return !snapshotProperties.nextSnapshotIsSamePlayer;
            case timepointsSinceSnapshot > 2:
                return true;
            default:
                Contract.fail(`Negative timepoints since snapshot: ${timepointsSinceSnapshot}, between current timepoint ${this.currentSnapshottedTimepointNumber} and snapshot timepoint ${snapshotProperties.timepointNumber}`);
        }
    }

    public setRequiresConfirmationToRollbackCurrentSnapshot(playerId: string) {
        this.actionSnapshots.setRequiresConfirmationToRollbackCurrentSnapshot(playerId);
    }

    public clearAllSnapshots(): void {
        this.actionSnapshots.clearAllSnapshots();
        this.phaseSnapshots.clearAllSnapshots();
        this.snapshotFactory.clearCurrentSnapshot();

        for (const playerSnapshots of this.manualSnapshots.values()) {
            playerSnapshots.clearAllSnapshots();
        }
    }
}
