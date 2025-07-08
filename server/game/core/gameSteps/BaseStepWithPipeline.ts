import { GamePipeline } from '../GamePipeline';
import { BaseStep } from './BaseStep';
import type { IStep } from './IStep';
import type { Card } from '../card/Card';
// import type { Player } from '../Player';
import type { IStatefulPromptResults } from './PromptInterfaces';

export abstract class BaseStepWithPipeline extends BaseStep implements IStep {
    public pipeline = new GamePipeline();

    public override continue() {
        try {
            return this.pipeline.continue(this.game);
        } catch (e) {
            this.game.reportError(e);
            return true;
        }
    }

    public queueStep(step: IStep) {
        this.pipeline.queueStep(step);
    }

    public isComplete() {
        return this.pipeline.length === 0;
    }

    public override onCardClicked(player: any, card: Card): boolean {  // : Player
        return this.pipeline.handleCardClicked(player, card);
    }

    public override onMenuCommand(player: any, arg: string, uuid: string, method: string) {  // : Player
        return this.pipeline.handleMenuCommand(player, arg, uuid, method);
    }

    public override onPerCardMenuCommand(player: any, arg: string, cardUuid: string, uuid: string, method: string) {  // : Player
        return this.pipeline.handlePerCardMenuCommand(player, arg, cardUuid, uuid, method);
    }

    public override onStatefulPromptResults(player: any, results: IStatefulPromptResults, uuid: string) {  // : Player
        return this.pipeline.handleStatefulPromptResults(player, results, uuid);
    }

    public cancelStep() {
        this.pipeline.cancelStep();
    }
}
