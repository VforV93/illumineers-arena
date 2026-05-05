import type { IUser } from './Settings';
import { ChatObjectType } from './game/core/Constants';

export class Spectator {
    public readonly buttons = [];
    public readonly menuTitle = 'Spectator mode';
    public readonly name: string;

    public constructor(
        public id: string,
        public user: IUser
    ) {
        this.name = this.user.username;
    }

    public getCardSelectionState() {
        return {};
    }

    public getLegalActionsForCard(_cardUuid: string): undefined {
        return undefined;
    }

    public getLegalChallengeTargetsForCard(_cardUuid: string): undefined {
        return undefined;
    }

    public getLegalSingerTargetsForCard(_cardUuid: string): undefined {
        return undefined;
    }

    public getLegalMoveToLocationTargetsForCard(_cardUuid: string): undefined {
        return undefined;
    }

    public getLegalShiftTargetsForCard(_cardUuid: string): undefined {
        return undefined;
    }

    public getShortSummary() {
        return {
            name: this.name,
            id: this.id,
            uuid: this.id,
            type: ChatObjectType.Spectator
        };
    }
}
