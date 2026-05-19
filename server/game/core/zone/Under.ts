import { registerState } from '../state/class-decorators';
import type { Card, ICardState } from '../card/Card';
import { ZoneName } from '../Constants';
import type Game from '../Game';
import type { Player } from '../Player';
import { SimpleZone } from './SimpleZone';


@registerState({ copyMode: 'shallow', autoInitialize: false })
export class UnderZone extends SimpleZone<Card<ICardState>> {
    public readonly controller: Card;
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