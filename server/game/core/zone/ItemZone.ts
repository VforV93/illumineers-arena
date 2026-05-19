import { registerState } from '../state/class-decorators';
import { ZoneName } from '../Constants';
import type Game from '../Game';
import { ConcretePlayZone } from './ConcretePlayZone';

@registerState({ copyMode: 'shallow', autoInitialize: false })
export class ItemZone extends ConcretePlayZone {
    public override readonly name: ZoneName.Item;

    public constructor(owner: Game) {
        super(owner);

        this.name = ZoneName.Item;
    }
}
