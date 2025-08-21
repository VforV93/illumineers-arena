import { ZoneName } from '../Constants';
import type Game from '../Game';
import { ConcretePlayZone } from './ConcretePlayZone';

export class CharacterZone extends ConcretePlayZone {
    public override readonly name: ZoneName.Character;

    public constructor(owner: Game) {
        super(owner);

        this.name = ZoneName.Character;
    }
}
