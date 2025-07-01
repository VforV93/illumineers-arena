import type { IGameObjectBaseState } from './GameObjectBase';

export interface IGameObjectState extends IGameObjectBaseState {
    id: string;
    nameField: string;
}