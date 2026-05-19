import type { GameObjectId } from '../../GameObjectBase';
import type { Player } from '../../Player';
import { UnderZone } from '../../zone/Under';
import type { Card, CardConstructor, ICardState } from '../Card';
import * as EnumHelpers from '../../utils/EnumHelpers';
import { stateRef } from '../../state/state-decorators';
import { registerStateBase } from '../../state/class-decorators';

export interface ICardWithUnderZoneProperty extends Card {
    setUnderZoneEnabled(enabledStatus: boolean): void;
    get underZone(): UnderZone | null;
    getCardsUnder(): Card[];
    hasCardUnder(): boolean;
    putCardUnder(card: Card): void;
    numberOfCardsUnder(): number;
}

export interface IWithUnderZonekState extends ICardState {
    underZone: GameObjectId<UnderZone> | null;
}

export function WithUnderZone<TBaseClass extends CardConstructor<TState>, TState extends ICardState>(BaseClass: TBaseClass) {
    @registerStateBase()
    class WithUnderZone extends (BaseClass as TBaseClass & CardConstructor<TState & IWithUnderZonekState>) implements ICardWithUnderZoneProperty {
        @stateRef<UnderZone>() public accessor underZone: UnderZone | null = null;

        public constructor(...args: any[]) {
            super(...args);
        }

        public setUnderZoneEnabled(enabledStatus: boolean): void {
            const zone = enabledStatus ? new UnderZone(this.game, this.owner, this) : null;
            this.underZone = zone;
        }

        public getCardsUnder(): Card[] {
            this.assertPropertyEnabledForZone(this.underZone, 'underZone');
            return this.underZone?.getCards() ?? [];
        }

        public hasCardUnder(): boolean {
            return (this.underZone?.getCards().length ?? 0) > 0;
        }

        public putCardUnder(card: Card): void {
            this.assertPropertyEnabledForZone(this.underZone, 'underZone');
            this.underZone?.addCard(card);
        }

        public numberOfCardsUnder(): number {
            return this.underZone?.getCards().length ?? 0;
        }

        public override getSummary(activePlayer: Player, overrideHidden: boolean = false) {
            const summary = super.getSummary(activePlayer, overrideHidden);
            if (EnumHelpers.isPlay(this.zoneName) && this.underZone != null) {
                return {
                    ...summary,
                    underCards: this.underZone.getCards().map((card) => ({ id: card.uuid, facedown: card.facedown }))
                };
            }
            return summary;
        }
    }

    return WithUnderZone;
}
