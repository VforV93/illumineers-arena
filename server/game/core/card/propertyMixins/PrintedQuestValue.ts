import { EffectName } from '../../Constants';
import { getPrintedAttributesOverride } from '../../ongoingEffect/effectImpl/PrintedAttributesOverride';
import * as Contract from '../../utils/Contract';
import type { Card, CardConstructor } from '../Card';
import { registerStateBase } from '../../state/class-decorators';

export interface ICardWithPrintedQuestValueProperty extends Card {
    getPrintedQuestValue(): number;
    getQuestValue(): number;
}

/**
 * Mixin function that adds the `printedQuestValue` and `QuestValue` properties to a base class.
 */
export function WithPrintedQuestValue<TBaseClass extends CardConstructor>(BaseClass: TBaseClass) {
    @registerStateBase()
    class WithPrintedQuestValue extends BaseClass implements ICardWithPrintedQuestValueProperty {
        public readonly printedQuestValue: number;

        // see Card constructor for list of expected args
        public constructor(...args: any[]) {
            super(...args);
            const [Player, cardData] = this.unpackConstructorArgs(...args);

            Contract.assertNotNullLike(cardData.quest_value);
            this.printedQuestValue = cardData.quest_value;
        }

        public getQuestValue(): number {
            return this.getPrintedQuestValue();
        }

        public getPrintedQuestValue(): number {
            if (this.hasOngoingEffect(EffectName.PrintedAttributesOverride)) {
                const override = getPrintedAttributesOverride('printedQuestValue', this.getOngoingEffectValues(EffectName.PrintedAttributesOverride));
                if (override != null) {
                    return override;
                }
            }
            return this.printedQuestValue;
        }

        public override hasQuestValue(): this is ICardWithPrintedQuestValueProperty {
            return true;
        }
    }

    return WithPrintedQuestValue;
}