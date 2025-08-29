import type { Zone } from '../../../Interfaces';
import { ZoneName, type Play } from '../../Constants';
import type Game from '../../Game';
import type { IInPlayCard, IInPlayCardState, InPlayCardConstructor } from '../baseClasses/InPlayCard';


// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface IItemPropertiesCardState extends IInPlayCardState { }

export interface IItemCard extends IInPlayCard {
    get defaultZone(): Play;
}


export function WithItemProperties<TBaseClass extends InPlayCardConstructor<TState>, TState extends IInPlayCardState>(BaseClass: TBaseClass) {
    return class AsItem extends (BaseClass as TBaseClass & InPlayCardConstructor<TState & IItemPropertiesCardState>) implements IItemCard {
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

        // ***************************************** ----- ----- ----- *****************************************
        protected override afterSetState(oldState) {
            super.afterSetState(oldState);
            // STATE: I don't wholly trust this covers all cases, but it's a good start at least.
            if (oldState.zone?.uuid !== this.state.zone.uuid) {
                const oldZone = this.game.gameObjectManager.get<Zone>(oldState.zone);
                this.movedFromZone = oldZone?.name;
                this.resolveAbilitiesForNewZone();
            }
        }
    };
}