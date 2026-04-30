import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, GainLoreType } from '../../../core/Constants';

// rules_text: CONSIGN TO THE DEPTHS , Banish one of your items — Gain 3 lore.
// flavor_text: If this is the only way, so be it.

export default class TritonDiscerningKing extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '159_URS',
            internalName: 'triton_discerning king',
        };
    }

    public override setupCardAbilities(registrar) {
        registrar.addActionAbility({
            title: 'CONSIGN TO THE DEPTHS',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.defeat({
                    cardCondition: (card, context) =>
                        card.type === CardType.Item &&
                        card.controller === context.source.controller,
                }),
            ],
            immediateEffect: AbilityHelper.immediateEffects.gainLore({ loreAmount: 3, type: GainLoreType.Other }),
        });
    }
}
