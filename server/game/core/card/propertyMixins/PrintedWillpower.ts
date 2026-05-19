import { EffectName } from '../../Constants';
import { getPrintedAttributesOverride } from '../../ongoingEffect/effectImpl/PrintedAttributesOverride';
import * as Contract from '../../utils/Contract';
import type { Card, CardConstructor } from '../Card';
import { registerStateBase } from '../../state/class-decorators';

export interface ICardWithPrintedWillpowerProperty extends Card {
    getPrintedWillpower(): number;
    getWillpower(): number;
}

/**
 * Mixin function that adds the `printedHp` and `hp` properties to a base class.
 * Note that this _does not_ add the damage property. See {@link WithDamage} for that.
 */
export function WithPrintedWillpower<TBaseClass extends CardConstructor>(BaseClass: TBaseClass) {
    @registerStateBase()
    class WithPrintedWillpower extends BaseClass implements ICardWithPrintedWillpowerProperty {
        public readonly printedWillpower: number;

        // see Card constructor for list of expected args
        public constructor(...args: any[]) {
            super(...args);
            const [Player, cardData] = this.unpackConstructorArgs(...args);

            Contract.assertNotNullLike(cardData.willpower);
            this.printedWillpower = cardData.willpower;
        }

        public getWillpower(): number {
            return this.getPrintedWillpower();
        }

        public getPrintedWillpower(): number {
            if (this.hasOngoingEffect(EffectName.PrintedAttributesOverride)) {
                const override = getPrintedAttributesOverride('printedWillpower', this.getOngoingEffectValues(EffectName.PrintedAttributesOverride));
                if (override != null) {
                    return override;
                }
            }
            return this.printedWillpower;
        }
    }

    return WithPrintedWillpower;
}