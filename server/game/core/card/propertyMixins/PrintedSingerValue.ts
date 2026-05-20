import type { Card, CardConstructor, ICardState } from '../Card';
import * as Contract from '../../utils/Contract';
import { getPrintedAttributesOverride } from '../../ongoingEffect/effectImpl/PrintedAttributesOverride';
import { EffectName } from '../../Constants';
import { registerStateBase } from '../../state/class-decorators';


export interface ICardWithPrintedSingerProperty extends Card {
    getPrintedSingerValue(): number;
    getSingerValue(): number;
}

export function WithPrintedSingerValue<TBaseClass extends CardConstructor<TState>, TState extends ICardState>(BaseClass: TBaseClass) {
    @registerStateBase()
    class WithPrintedSingerValue extends (BaseClass as TBaseClass & CardConstructor<TState>) {
        public readonly printedSinger: number;

        public constructor(...args: any[]) {
            super(...args);
            const [Player, cardData] = this.unpackConstructorArgs(...args);

            Contract.assertNotNullLike(cardData.ink_cost);
            this.printedSinger = cardData.ink_cost;
        }

        public getSingerValue(): number {
            return this.getPrintedSingerValue();
        }

        public getPrintedSingerValue(): number {
            if (this.hasOngoingEffect(EffectName.PrintedAttributesOverride)) {
                const override = getPrintedAttributesOverride('printedSinger', this.getOngoingEffectValues(EffectName.PrintedAttributesOverride));
                if (override != null) {
                    return override;
                }
            }
            return this.printedSinger;
        }

        public override hasSingerValue(): this is ICardWithPrintedSingerProperty {
            return true;
        }
    }

    return WithPrintedSingerValue;
}