import type { Card, CardConstructor, ICardState } from '../Card';
import * as Contract from '../../utils/Contract';
import { EffectName } from '../../Constants';
import { getPrintedAttributesOverride } from '../../ongoingEffect/effectImpl/PrintedAttributesOverride';
import { registerStateBase } from '../../state/class-decorators';


export interface ICardWithPrintedStrengthProperty extends Card {
    getPrintedStrength(): number;
    getStrength(): number;
}

/** Mixin function that adds the `printedPower` property to a base class. */
export function WithPrintedStrength<TBaseClass extends CardConstructor<TState>, TState extends ICardState>(BaseClass: TBaseClass) {
    @registerStateBase()
    class WithPrintedPower extends (BaseClass as TBaseClass & CardConstructor<TState>) {
        public readonly printedPower: number;

        // see Card constructor for list of expected args
        public constructor(...args: any[]) {
            super(...args);
            const [Player, cardData] = this.unpackConstructorArgs(...args);

            Contract.assertNotNullLike(cardData.strength);
            this.printedPower = cardData.strength;
        }

        public getStrength(): number {
            return this.getPrintedStrength();
        }

        public getPrintedStrength(): number {
            if (this.hasOngoingEffect(EffectName.PrintedAttributesOverride)) {
                const override = getPrintedAttributesOverride('printedStrength', this.getOngoingEffectValues(EffectName.PrintedAttributesOverride));
                if (override != null) {
                    return override;
                }
            }
            return this.printedPower;
        }
    }

    return WithPrintedPower;
}