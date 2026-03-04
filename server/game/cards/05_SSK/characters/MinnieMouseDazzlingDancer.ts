// rules_text: DANCE-OFF Whenever this character or one of your characters named Mickey Mouse challenges another character, gain 1 lore.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MinnieMouseDazzlingDancer extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '126_SSK',
            internalName: 'minnie mouse_dazzling dancer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[DANCE-OFF] Whenever this character or one of your characters named Mickey Mouse challenges another character, gain 1 lore.',
            when: {
                onAttackDeclared: (event, context) =>
                    event.attack.attacker.owner === context.source.owner &&
                    (event.attack.attacker === context.source || event.attack.attacker.title === 'Mickey Mouse')
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore({ type: GainLoreType.Other, loreAmount: 1 })
        });
    }
}
