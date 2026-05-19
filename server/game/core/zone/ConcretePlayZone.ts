import type { IInPlayCard } from '../card/baseClasses/InPlayCard';
import type { ZoneName } from '../Constants';
import type Game from '../Game';
import type { ICMPlayZoneCardFilterProperties } from './ConcreteOrMetaPlayZone';
import { ConcreteOrMetaPlayZone } from './ConcreteOrMetaPlayZone';
import type { IAddRemoveZone } from './ZoneAbstract';
import { registerStateBase } from '../state/class-decorators';


/**
 * Base class for the "concrete" play zones - character, location and item - which are not the meta-zone PlayZone
 */
@registerStateBase()
export abstract class ConcretePlayZone extends ConcreteOrMetaPlayZone implements IAddRemoveZone {
    public override readonly hiddenForPlayers: null;
    public abstract override readonly name: ZoneName;

    public constructor(owner: Game) {
        super(owner);

        this.hiddenForPlayers = null;
    }

    public override getCards(filter?: ICMPlayZoneCardFilterProperties): IInPlayCard[] {
        const filterFn = this.buildFilterFn(filter);

        let cards: IInPlayCard[] = this.cards;
        if (filter?.controller) {
            cards = cards.filter((card) => card.controller === filter.controller);
        }

        return cards.filter(filterFn);
    }

    public override hasSomeCard(filter: ICMPlayZoneCardFilterProperties): boolean {
        const filterFn = this.buildFilterFn(filter);
        for (const card of this.cards) {
            if (filter?.controller && card.controller !== filter.controller) {
                continue;
            }
            if (filterFn(card)) {
                return true;
            }
        }
        return false;
    }
}
