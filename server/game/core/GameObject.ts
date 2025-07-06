import type Game from './Game';
import type { IGameObjectBaseState } from './GameObjectBase';
import { GameObjectBase } from './GameObjectBase';

export interface IGameObjectState extends IGameObjectBaseState {
    id: string;
    nameField: string;
}


// TODO: Rename to TargetableGameObject? Or something to imply this is a object with effects (as opposed to an Ability).
export abstract class GameObject<T extends IGameObjectState = IGameObjectState> extends GameObjectBase<T> {
    private ongoingEffects = []; //  as IOngoingCardEffect[];

    public get name() {
        return this.state.nameField;
    }

    public constructor(
        game: Game,
        name: string,
        id?: string
    ) {
        super(game);

        this.state.id = id ?? name;
        this.state.nameField = name;
    }
}