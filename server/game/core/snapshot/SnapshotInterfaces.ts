import type { PhaseName } from '../Constants';
import { SnapshotType } from '../Constants';
import type { GameObjectBase } from '../GameObjectBase';

/**
 * Branded GameObject identifier used by the snapshot/undo state model.
 * The runtime value is a string (the GameObject uuid). The brand prevents
 * mixing ids of different concrete classes at compile time.
 *
 * Note: existing code uses `GameObjectRef<T>` ({ isRef: true; uuid: string }).
 * `GameObjectId<T>` is the new identity used by the v8-serializable state shape.
 * The two coexist; Phase B and later migrate consumers.
 */
export type GameObjectId<T extends GameObjectBase = GameObjectBase> =
    string & { readonly __brand: unique symbol; readonly __for?: T };

/**
 * Re-export so consumers can import all snapshot types from this module.
 */
export { SnapshotType };

export enum SnapshotTimepoint {
    StartOfPhase = 'startOfPhase',
    EndOfPhase = 'endOfPhase',
    Action = 'action',
    Mulligan = 'mulligan',
    SetupResource = 'setupResource',

    /** Lorcana naming (forceteki: RegroupResource) */
    ReadyResource = 'readyResource',

    /** Lorcana naming (forceteki: RegroupReadyCards) */
    ReadyCards = 'readyCards',
}

export enum RollbackEntryPointType {
    Setup = 'setup',
    Round = 'round',
}

export enum RollbackSetupEntryPoint {
    StartOfSetupPhase = 'startOfSetupPhase',
    WithinSetupPhase = 'withinSetupPhase',
}

export enum RollbackRoundEntryPoint {
    StartOfReadyPhase = 'startOfReadyPhase',
    WithinReadyPhase = 'withinReadyPhase',
    EndOfReadyPhase = 'endOfReadyPhase',
    StartOfActionPhase = 'startOfActionPhase',
    WithinActionPhase = 'withinActionPhase',
    EndOfActionPhase = 'endOfActionPhase',
}

export enum QuickUndoAvailableState {
    NoSnapshotAvailable = 'noSnapshotAvailable',
    UndoRequestsBlocked = 'undoRequestsBlocked',
    FreeUndoAvailable = 'freeUndoAvailable',
    RequestUndoAvailable = 'requestUndoAvailable',
    WaitingForConfirmation = 'waitingForConfirmation',
}

export interface IActionSnapshotSettings {
    type: SnapshotType.Action;
    playerId: string;
}
export interface IPhaseSnapshotSettings {
    type: SnapshotType.Phase;
    phaseName: PhaseName;
}
export interface IManualSnapshotSettings {
    type: SnapshotType.Manual;
    playerId: string;
    snapshotId?: number;
}
export interface IQuickSnapshotSettings {
    type: SnapshotType.Quick;
    playerId: string;
}

export type ISnapshotSettings =
  | IActionSnapshotSettings
  | IPhaseSnapshotSettings
  | IManualSnapshotSettings
  | IQuickSnapshotSettings;

export type IGetSnapshotSettings =
    | (IActionSnapshotSettings & { actionOffset?: number })
    | (IPhaseSnapshotSettings & { phaseOffset?: number })
    | IManualSnapshotSettings
    | IQuickSnapshotSettings;

export interface IGameSnapshot {
    id: number;
    lastGameObjectId: number;
    actionNumber: number;
    roundNumber: number;
    phase: PhaseName;
    timepoint: SnapshotTimepoint;
    timepointNumber: number;
    activePlayerId?: string;

    /** v8.serialize(game.state) */
    gameState: Buffer;

    /** v8.serialize(Record<uuid, IGameObjectBaseState>) */
    states: Buffer;

    /** Opaque PRNG state captured from IRandomness.rngState */
    rngState: unknown;
    requiresConfirmationToRollback: boolean;
    nextSnapshotIsSamePlayer?: boolean;
}

export type ISnapshotProperties = Omit<IGameSnapshot, 'gameState' | 'states'>;

export interface IRollbackSetupEntryPointResult {
    type: RollbackEntryPointType.Setup;
    entryPoint: RollbackSetupEntryPoint;
}
export interface IRollbackRoundEntryPointResult {
    type: RollbackEntryPointType.Round;
    entryPoint: RollbackRoundEntryPoint;
}
export type IRollbackEntryPoint = IRollbackSetupEntryPointResult | IRollbackRoundEntryPointResult;

export type IRollbackResult =
  | { success: true; entryPoint: IRollbackEntryPoint; rolledPastGameEnd: boolean }
  | { success: false };

export interface ICanRollBackResult {
    requiresConfirmation: boolean;
    isSameTimepoint?: boolean;
}

/**
 * IGameState — POJO mirrored on Game.state for snapshotting. Phase C migrates
 * Game.state to this exact shape; until then, the existing GameStateManager
 * shape coexists.
 */
export interface IGameState {
    roundNumber: number;
    actionNumber: number;
    currentPhase: PhaseName;
    initiativePlayer?: GameObjectId | null;
    actionPhaseActivePlayer?: GameObjectId | null;
    initialFirstPlayer?: GameObjectId | null;
    allCards: GameObjectId[];
    movedCards?: GameObjectId[];
    isInitiativeClaimed?: boolean;
    prevActionPhasePlayerPassed?: boolean;
    lastGameEventId?: number;
    winnerNames: string[];
}

/**
 * Runtime check for the offset constraint on IGetSnapshotSettings.
 * Must be applied at the call site that consumes user-supplied offsets.
 */
export function assertOffsetIsNonPositive(
    offset: number | undefined,
    kind: 'actionOffset' | 'phaseOffset'
): void {
    if (offset !== undefined && offset > 0) {
        throw new Error(`${kind} must be <= 0, got ${offset}`);
    }
}
