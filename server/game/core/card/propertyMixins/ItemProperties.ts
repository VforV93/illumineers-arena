import type { MoveZoneDestination } from '../../Constants';
import { ZoneName, type Play } from '../../Constants';
import type Game from '../../Game';
import type { IInPlayCard, IInPlayCardState, InPlayCardConstructor } from '../baseClasses/InPlayCard';
import type { CardConstructor } from '../Card';
import { InitializeCardStateOption } from '../Card';
import { WithUnderZone, type ICardWithUnderZoneProperty } from './UnderZone';
import * as EnumHelpers from '../../utils/EnumHelpers';
import { registerStateBase } from '../../state/class-decorators';


// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface IItemPropertiesCardState extends IInPlayCardState { }

export interface IItemCard extends IInPlayCard, ICardWithUnderZoneProperty {
    get defaultZone(): Play;
}


export function WithItemProperties<TBaseClass extends InPlayCardConstructor<TState>, TState extends IInPlayCardState>(BaseClass: TBaseClass) {
    const ItemWithUnderZoneClass = WithUnderZone(BaseClass as TBaseClass & CardConstructor<TState>);
    @registerStateBase()
    class AsItem extends ItemWithUnderZoneClass {
        public static registerRulesListeners(game: Game) {
            // register listeners also here like CharacterProperties?
        }

        // ************************************* FIELDS AND PROPERTIES *************************************
        public get defaultZone(): Play {
            return ZoneName.Item;
        }

        // ****************************************** CONSTRUCTOR ******************************************
        public constructor(...args: any[]) {
            super(...args);
            const [Player, cardData] = this.unpackConstructorArgs(...args);

            // this._cardsPlayedThisWatcher = AbilityHelper.stateWatchers.cardsPlayedThisPhase(this.owner.game.stateWatcherRegistrar, this);  ???
        }

        public override moveTo(targetZoneName: MoveZoneDestination, initializeCardState: InitializeCardStateOption = InitializeCardStateOption.Initialize) {
            if (!EnumHelpers.isPlay(targetZoneName as ZoneName) && this.underZone != null) {
                for (const cardUnder of [...this.underZone.cards]) {
                    cardUnder.moveTo(targetZoneName, initializeCardState);
                }
            }
            super.moveTo(targetZoneName, initializeCardState);
        }

        // ***************************************** ----- ----- ----- *****************************************
        // protected override afterSetState(oldState) {
        //     super.afterSetState(oldState);
        //     // STATE: I don't wholly trust this covers all cases, but it's a good start at least.
        //     if (oldState.zone?.uuid !== this.zone?.uuid) {
        //         const oldZone = this.game.gameObjectManager.get<Zone>(oldState.zone);
        //         this.movedFromZone = oldZone?.name;
        //         this.resolveAbilitiesForNewZone();
        //     }
        // }
    }

    return AsItem;
}