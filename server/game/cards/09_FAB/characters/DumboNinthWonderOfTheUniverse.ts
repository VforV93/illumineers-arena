import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityType, GainLoreType, KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class DumboNinthWonderOfTheUniverse extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '45_FAB',
            internalName: 'dumbo_ninth wonder of the universe',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[BREAKING RECORDS] <EXERT> 1<INK_COST> — Draw a card and gain 1 lore',
            cost: [AbilityHelper.costs.exhaustSelf(), AbilityHelper.costs.abilityActivationResourceCost(1)],
            immediateEffect: AbilityHelper.immediateEffects.simultaneous([
                AbilityHelper.immediateEffects.draw({ amount: 1 }),
                AbilityHelper.immediateEffects.gainLore({ type: GainLoreType.Other, loreAmount: 1 })
            ])
        });

        registrar.addConstantAbility({
            title: '[MAKING HISTORY] Your other characters with Evasive gain "<EXERT>, <INK_COST> 1 — Draw a card and gain 1 lore."',
            matchTarget: (card, context) => card.controller === context.source.controller && card !== context.source && card.isCharacter() && card.hasSomeKeyword(KeywordName.Evasive),
            ongoingEffect: AbilityHelper.ongoingEffects.gainAbility({
                type: AbilityType.Effect,
                title: '[MAKING HISTORY] <EXERT>, <INK_COST> 1 — Draw a card and gain 1 lore.',
                cost: [AbilityHelper.costs.exhaustSelf(), AbilityHelper.costs.abilityActivationResourceCost(1)],
                immediateEffect: AbilityHelper.immediateEffects.simultaneous([
                    AbilityHelper.immediateEffects.draw({ amount: 1 }),
                    AbilityHelper.immediateEffects.gainLore({ type: GainLoreType.Other, loreAmount: 1 })
                ])
            })
        });
    }
}

