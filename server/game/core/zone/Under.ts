import { registerState } from '../state/class-decorators';
import { stateRefRequired } from '../state/state-decorators';
import type { Card, ICardState } from '../card/Card';
import { ZoneName } from '../Constants';
import type Game from '../Game';
import type { Player } from '../Player';
import { SimpleZone } from './SimpleZone';
import type { IZoneState } from './SimpleZone';
import type { GameObjectRef } from '../GameObjectBase';


export interface IUnderZoneState extends IZoneState<Card<ICardState>> {
    controller: GameObjectRef<Card>;
}

@registerState({ copyMode: 'shallow', autoInitialize: false })
export class UnderZone extends SimpleZone<Card<ICardState>, IUnderZoneState> {
    @stateRefRequired<Card>() public accessor controller!: Card;
    public override readonly hiddenForPlayers: null;
    public override readonly name: ZoneName.Under;
    public override readonly owner: Player;

    public constructor(game: Game, owner: Player, controller: Card) {
        super(game, owner);

        this.controller = controller;
        this.hiddenForPlayers = null;
        this.name = ZoneName.Under;
    }

    public override toString() {
        return `${this.owner.name}:${this.controller.internalName}:${this.name}`;
    }
}
