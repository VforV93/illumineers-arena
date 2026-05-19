
import type { IPlayableCard } from '../card/baseClasses/PlayableCard';
import { ZoneName, RelativePlayer } from '../Constants';
import type Game from '../Game';
import type { Player } from '../Player';
import { PlayerZone } from './PlayerZone';
import { registerState } from '../state/class-decorators';

@registerState({ copyMode: 'shallow', autoInitialize: false })
export class HandZone extends PlayerZone<IPlayableCard> {
    public override readonly hiddenForPlayers: RelativePlayer.Opponent;
    public override readonly name: ZoneName.Hand;

    public constructor(game: Game, owner: Player) {
        super(game, owner);

        this.hiddenForPlayers = RelativePlayer.Opponent;
        this.name = ZoneName.Hand;
    }
}
