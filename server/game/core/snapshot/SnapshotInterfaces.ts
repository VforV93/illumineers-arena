import type { PhaseName } from '../Constants';
import { SnapshotType } from '../Constants';
import type { Card } from '../card/Card';
import type { GameObjectRef, IGameObjectBase } from '../GameObjectBase';
import type { Player } from '../Player';

// A generic helper type
declare const __brand: unique symbol;
declare const __gameObjectTypeBrand: unique symbol;

// eslint-disable-next-line @typescript-eslint/consistent-type-definitions
type Brand<B> = { [__brand]: B };
type Branded<T, B> = T & Brand<B>;
// A branded type for GameObject IDs. This is just a string, but the branding prevents it from being accidentally interchanged with other strings.
export type GameObjectId<T extends IGameObjectBase = IGameObjectBase> = Branded<string, 'GameObjectId'> & { readonly [__gameObjectTypeBrand]?: T };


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
 * IGameState — POJO mirrored on `Game.state` for snapshotting via v8.serialize.
 *
 * **Divergences from forceteki** (deferred):
 * - Player/Card refs are stored as `GameObjectRef<T>` (illumineers idiom — `{ isRef: true, uuid }`)
 *   rather than forceteki's branded `GameObjectId<T>`. Adopting the branded-string idiom
 *   requires migrating `getRef()` → `getObjectId()` across all GO call sites and updating
 *   `gameObjectManager.get()` to accept the branded string. Tracked as a separate future PR.
 * - Lorcana-specific fields (`firstPlayerChooser`, `currentMulliganPlayer`,
 *   `resolvedFirstPlayerChooserId`) drive the mulligan and first-player selection flows;
 *   forceteki has no analogue.
 * - Forceteki has `currentPhase` and `movedCards` on `Game.state`; illumineers stores those
 *   on `Game` directly. Migrating them into `state` would touch every getter that reads
 *   `game.currentPhase` / `game.movedCards` — out of scope for the snapshot/undo subsystem,
 *   which serializes `state` as-is.
 */
export interface IGameState {
    roundNumber: number;
    resolvedFirstPlayerChooserId: string | null;
    initialFirstPlayer: GameObjectRef<Player> | null;
    firstPlayerChooser: GameObjectRef<Player> | null;
    currentMulliganPlayer: GameObjectRef<Player> | null;
    actionPhaseActivePlayer: GameObjectRef<Player> | null;
    allCards: GameObjectRef<Card>[];
    actionNumber: number;
    readonly winnerNames: string[];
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
