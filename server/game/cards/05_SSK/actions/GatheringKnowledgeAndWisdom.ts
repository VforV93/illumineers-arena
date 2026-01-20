import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { GainLoreType } from '../../../core/Constants';

export default class GatheringKnowledgeAndWisdom extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '62_SSK',
            internalName: 'gathering knowledge and wisdom',
        };
    }

    public override setupCardAbilities (registrar) {
        registrar.setActionAbility({
            title: 'Gain 2 lore.',
            immediateEffect: AbilityHelper.immediateEffects.gainLore({ loreAmount: 2, type: GainLoreType.Other })
        });
    }
}

