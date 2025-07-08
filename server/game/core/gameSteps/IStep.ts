import type { GamePipeline } from '../GamePipeline';
import type { Card } from '../card/Card';
// import type { Player } from '../Player';
import type { IStatefulPromptResults } from './PromptInterfaces';

export interface IStep {
    onCardClicked(player: any, card: Card): boolean;  // : Player
    onMenuCommand(player: any, arg: string, uuid: string, method: string): boolean;  // : Player
    onPerCardMenuCommand(player: any, arg: string, cardUuid: string, uuid: string, method: string): boolean;  // : Player
    onStatefulPromptResults(player: any, results: IStatefulPromptResults, uuid: string): boolean;  // : Player
    getDebugInfo(): string;
    pipeline?: GamePipeline;
    queueStep?(step: IStep): void;
    cancelStep?(): void;
    isComplete?(): boolean;
    takeSnapshot?(): number;
    rollbackToSnapshot?(snapshotId: number | null): void;

    /**
     * Resolve the pipeline step
     * @returns {boolean} True if step has finished resolving upon return, false if it has not (typically because new steps have been queued that need to be resolved first)
     */
    continue(): undefined | boolean;
}
