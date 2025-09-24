import { EffectName } from '../core/Constants';
import type { CalculateOngoingEffect } from '../core/ongoingEffect/effectImpl/DynamicOngoingEffectImpl';
import { OngoingEffectValueWrapper } from '../core/ongoingEffect/effectImpl/OngoingEffectValueWrapper';
import type { StatsModifier } from '../core/ongoingEffect/effectImpl/StatsModifier';
import StatsModifierWrapper from '../core/ongoingEffect/effectImpl/StatsModifierWrapper';
import { OngoingEffectBuilder } from '../core/ongoingEffect/OngoingEffectBuilder';
import { cardCannot } from './CardCannot';


export = {
    modifyStats: (modifier: StatsModifier | CalculateOngoingEffect<StatsModifier>) => {
        switch (typeof modifier) {
            case 'function':
                return OngoingEffectBuilder.card.dynamic(EffectName.ModifyStats, modifier);
            default:
                return OngoingEffectBuilder.card.static(
                    EffectName.ModifyStats,
                    (game) => new OngoingEffectValueWrapper(game, modifier, { format: 'give {0}', args: [StatsModifierWrapper.statsModifierDescription(modifier)] })
                );
        }
    },


    cardCannot,
};