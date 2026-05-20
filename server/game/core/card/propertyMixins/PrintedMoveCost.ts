import type { Card, CardConstructor, ICardState } from '../Card';
import * as Contract from '../../utils/Contract';
import { EffectName } from '../../Constants';
import { getPrintedAttributesOverride } from '../../ongoingEffect/effectImpl/PrintedAttributesOverride';
import { registerStateBase } from '../../state/class-decorators';

export interface ICardWithPrintedMoveCostProperty extends Card {
    getPrintedMoveCost(): number;
    getMoveCost(): number;
}

/** Mixin function that adds the `printedMoveCost` property to a base class. */
export function WithPrintedMoveCost<TBaseClass extends CardConstructor<TState>, TState extends ICardState>(BaseClass: TBaseClass) {
    @registerStateBase()
    class WithPrintedMoveCost extends (BaseClass as TBaseClass & CardConstructor<TState>) {
        public readonly printedMoveCost: number;

        // see Card constructor for list of expected args
        public constructor(...args: any[]) {
            super(...args);
            const [Player, cardData] = this.unpackConstructorArgs(...args);

            Contract.assertNotNullLike(cardData.move_cost);
            this.printedMoveCost = cardData.move_cost;
        }

        public getMoveCost(): number {
            return this.getPrintedMoveCost();
        }

        public getPrintedMoveCost(): number {
            if (this.hasOngoingEffect(EffectName.PrintedAttributesOverride)) {
                const override = getPrintedAttributesOverride('printedMoveCost', this.getOngoingEffectValues(EffectName.PrintedAttributesOverride));
                if (override != null) {
                    return override;
                }
            }
            return this.printedMoveCost;
        }
    }

    return WithPrintedMoveCost;
}