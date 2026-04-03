import type { GameObjectRef } from '../../GameObjectBase';
import type { Player } from '../../Player';
import { UnderZone } from '../../zone/Under';
import type { Card, CardConstructor, ICardState } from '../Card';
import * as EnumHelpers from '../../utils/EnumHelpers';


export interface ICardWithUnderZoneProperty extends Card {
    setUnderZoneEnabled(enabledStatus: boolean): void;
    get underZone(): UnderZone;
    getCardsUnder(): Card[];
    hasCardUnder(): boolean;
    putCardUnder(card: Card): void;
    numberOfCardsUnder(): number;
}

export interface IWithUnderZonekState extends ICardState {
    underZone: GameObjectRef<UnderZone> | null;
}

export function WithUnderZone<TBaseClass extends CardConstructor<TState>, TState extends ICardState>(BaseClass: TBaseClass) {
    return class WithUnderZone extends (BaseClass as TBaseClass & CardConstructor<TState & IWithUnderZonekState>) implements ICardWithUnderZoneProperty {
        public constructor(...args: any[]) {
            super(...args);

            this.state.underZone = null;
        }

        public setUnderZoneEnabled(enabledStatus: boolean): void {
            const zone = enabledStatus ? new UnderZone(this.game, this.owner, this) : null;
            this.state.underZone = zone?.getRef();
        }

        public get underZone(): UnderZone {
            this.assertPropertyEnabledForZone(this.state.underZone, 'underZone');
            return this.game.gameObjectManager.get(this.state.underZone);
        }

        public getCardsUnder(): Card[] {
            this.assertPropertyEnabledForZone(this.state.underZone, 'underZone');
            return this.underZone?.getCards();
        }

        public hasCardUnder(): boolean {
            return this.underZone?.getCards().length > 0;
        }

        public putCardUnder(card: Card): void {
            this.underZone.addCard(card);
        }

        public numberOfCardsUnder(): number {
            return this.underZone?.getCards().length ?? 0;
        }

        public override getSummary(activePlayer: Player, overrideHidden: boolean = false) {
            const summary = super.getSummary(activePlayer, overrideHidden);
            if (EnumHelpers.isPlay(this.zoneName) && this.state.underZone) {
                const zone = this.game.gameObjectManager.get(this.state.underZone);
                return {
                    ...summary,
                    underCards: zone.getCards().map((card) => ({ id: card.uuid, facedown: card.facedown }))
                };
            }
            return summary;
        }
    };
}