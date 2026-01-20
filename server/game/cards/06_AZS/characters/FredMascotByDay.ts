import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class FredMascotByDay extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '75_AZS',
            internalName: 'fred_mascot by day'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[HOW COOL IS THAT] Whenever this character is challenged, gain 2 lore.',
            when: {
                onAttackDeclared: (event, context) => event.attack.targets.includes(context.source)
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore({ loreAmount: 2, type: GainLoreType.Other })
        });
    }
}