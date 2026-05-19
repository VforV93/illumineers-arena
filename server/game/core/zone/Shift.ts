import { registerState } from '../state/class-decorators';
import type { Card } from '../card/Card';
import type { ICharacterCard } from '../card/propertyMixins/CharacterProperties';
import { ZoneName } from '../Constants';
import type Game from '../Game';
import type { Player } from '../Player';
import { SimpleZone } from './SimpleZone';
import * as Contract from '../utils/Contract';

@registerState({ copyMode: 'shallow', autoInitialize: false })
export class ShiftZone extends SimpleZone<ICharacterCard> {
    public readonly captor: ICharacterCard;
    public override readonly hiddenForPlayers: null;
    public override readonly name: ZoneName.Shift;
    public override readonly owner: Player;

    public constructor(game: Game, owner: Player, captor: Card) {
        Contract.assertTrue(captor.isCharacter(), `Attempting to create a capture zone with card ${captor.internalName} but it is not a character card`);

        super(game, owner);

        this.hiddenForPlayers = null;
        this.name = ZoneName.Shift;

        this.captor = captor;
    }

    public override addCard(card: ICharacterCard) {
        Contract.assertTrue(card.isCharacter(), `Attempting to add card ${card.internalName} to ${this} but it is not a character card`);
        super.addCard(card);
    }

    public override toString() {
        return `${this.owner.name}:${this.captor.internalName}:${this.name}`;
    }
}