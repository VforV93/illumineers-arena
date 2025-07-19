// import type { IInPlayCard } from '../card/baseClasses/InPlayCard'; TODO change these once propertyMicins and InPlayCard are implemented.
// import type { IUnitCard } from '../card/propertyMixins/UnitProperties';
// import type { UpgradeCard } from '../card/UpgradeCard';
import type { IInPlayCard } from '../card/baseClasses/InPlayCard';
import { ZoneName } from '../Constants';
import { CardType } from '../Constants';
import type Game from '../Game';
import type { Player } from '../Player';
import type { IZoneState } from './SimpleZone';
import { SimpleZone } from './SimpleZone';
import type { IZoneCardFilterProperties } from './ZoneAbstract';

export interface IPlayZoneCardFilterProperties extends IZoneCardFilterProperties {
    controller?: Player;
}

// export abstract class ConcreteOrMetaArenaZone<TState extends IZoneState<IInPlayCard> = IZoneState<IInPlayCard>> extends SimpleZone<IInPlayCard, TState> {
export class PlayZone<TState extends IZoneState<IInPlayCard> = IZoneState<IInPlayCard>> extends SimpleZone<IInPlayCard, TState> {
    public override readonly hiddenForPlayers: null;
    public override readonly name: ZoneName.Play;
    public override readonly owner: Game;

    public constructor(owner: Game) {
        super(owner);

        this.name = ZoneName.Play;
    }

    public override getCards(filter?: IPlayZoneCardFilterProperties): IInPlayCard[] {
        const filterFn = this.buildFilterFn(filter);

        let cards: IInPlayCard[] = this.cards;
        if (filter?.controller) {
            cards = cards.filter((card) => card.controller === filter.controller);
        }

        return cards.filter(filterFn);
    }

    public override hasSomeCard(filter: IPlayZoneCardFilterProperties): boolean {
        return super.hasSomeCard(filter);
    }

    public getCharacterCards(filter?: Omit<IPlayZoneCardFilterProperties, 'type'>): any[] {  //  : IUnitCard -> ICharacterCard
        return this.getCards({ ...filter, type: CardType.Character }) as any[];  // : IUnitCard -> ICharacterCard
    }

    public getItemCards(filter?: Omit<IPlayZoneCardFilterProperties, 'type'>): any[] {  // : UpgradeCard -> IItemCard
        return this.getCards({ ...filter, type: CardType.Item }) as any[];  // UpgradeCard -> IItemCard
    }
}
