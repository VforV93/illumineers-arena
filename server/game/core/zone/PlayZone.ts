// import type { UpgradeCard } from '../card/UpgradeCard';
import { registerState } from '../state/class-decorators';
import type { IInPlayCard } from '../card/baseClasses/InPlayCard';
import type { ZoneName } from '../Constants';
import { WildcardZoneName } from '../Constants';
import type Game from '../Game';
import type { CharacterZone } from './CharacterZone';
import { ConcreteOrMetaPlayZone, type ICMPlayZoneCardFilterProperties } from './ConcreteOrMetaPlayZone';
import type { ConcretePlayZone } from './ConcretePlayZone';
import type { ItemZone } from './ItemZone';
import type { LocationZone } from './LocationZone';

export interface IPlayZoneCardFilterProperties extends ICMPlayZoneCardFilterProperties {
    arena?: ZoneName.Character | ZoneName.Location | ZoneName.Item | WildcardZoneName.AnyPlay;
}

export type IPlaySpecificTypeCardFilterProperties = Omit<IPlayZoneCardFilterProperties, 'type'>;

@registerState({ copyMode: 'shallow', autoInitialize: false })
export class PlayZone extends ConcreteOrMetaPlayZone {
    public override readonly hiddenForPlayers: null;
    public override readonly name: WildcardZoneName.AnyPlay;

    private characterZone: CharacterZone;
    private locationZone: LocationZone;
    private itemZone: ItemZone;

    public constructor(owner: Game, characterZone: CharacterZone, locationZone: LocationZone, itemZone: ItemZone) {
        super(owner);

        this.hiddenForPlayers = null;
        this.name = WildcardZoneName.AnyPlay;

        this.characterZone = characterZone;
        this.locationZone = locationZone;
        this.itemZone = itemZone;
    }


    private get zones(): ConcretePlayZone[] {
        return [this.characterZone, this.locationZone, this.itemZone];
    }

    public override get cards(): IInPlayCard[] {
        return this.zones.flatMap((arena) => arena.cards);
    }

    public override get count() {
        let cardCount = 0;
        this.zones.forEach((zone) => cardCount += zone.count);
        return cardCount;
    }

    public override getCards(filter?: IPlayZoneCardFilterProperties): IInPlayCard[] {
        let cards: IInPlayCard[] = [];

        for (const zone of this.zones) {
            if (!filter?.arena || filter.arena === WildcardZoneName.AnyPlay || filter.arena === zone.name) {
                cards = cards.concat(zone.getCards(filter));
            }
        }

        return cards;
    }

    public override hasSomeCard(filter: IPlayZoneCardFilterProperties): boolean {
        return super.hasSomeCard(filter);
    }
}
