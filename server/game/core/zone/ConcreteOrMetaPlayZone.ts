import type { IInPlayCard } from '../card/baseClasses/InPlayCard';
import type { ICharacterCard } from '../card/propertyMixins/CharacterProperties';
import type { ILocationCard } from '../card/propertyMixins/LocationProperties';
import { CardType } from '../Constants';
import type Game from '../Game';
import type { Player } from '../Player';
import type { IZoneState } from './SimpleZone';
import { SimpleZone } from './SimpleZone';
import type { IZoneCardFilterProperties } from './ZoneAbstract';
import { registerStateBase } from '../state/class-decorators';

export interface ICMPlayZoneCardFilterProperties extends IZoneCardFilterProperties {
    controller?: Player;
}

@registerStateBase()
export abstract class ConcreteOrMetaPlayZone<TState extends IZoneState<IInPlayCard> = IZoneState<IInPlayCard>> extends SimpleZone<IInPlayCard, TState> {
    public override readonly hiddenForPlayers: null;
    public override readonly owner: Game;

    public abstract override getCards(filter?: ICMPlayZoneCardFilterProperties): IInPlayCard[];

    public override hasSomeCard(filter: ICMPlayZoneCardFilterProperties): boolean {
        return super.hasSomeCard(filter);
    }

    public getCharacterCards(filter?: Omit<ICMPlayZoneCardFilterProperties, 'type'>): ICharacterCard[] {
        return this.getCards({ ...filter, type: CardType.Character }) as ICharacterCard[];
    }

    public getLocationCards(filter?: Omit<ICMPlayZoneCardFilterProperties, 'type'>): ILocationCard[] {
        return this.getCards({ ...filter, type: CardType.Location }) as ILocationCard[];
    }

    public getItemCards(filter?: Omit<ICMPlayZoneCardFilterProperties, 'type'>): any[] {  // : UpgradeCard -> IItemCard
        return this.getCards({ ...filter, type: CardType.Item }) as any[];  // UpgradeCard -> IItemCard
    }
}