import { registerState } from '../state/class-decorators';
import { ZoneName } from '../Constants';
import type Game from '../Game';
import { ConcretePlayZone } from './ConcretePlayZone';

@registerState({ copyMode: 'shallow', autoInitialize: false })
export class CharacterZone extends ConcretePlayZone {
    public override readonly name: ZoneName.Character;

    public constructor(owner: Game) {
        super(owner);

        this.name = ZoneName.Character;
    }
}
