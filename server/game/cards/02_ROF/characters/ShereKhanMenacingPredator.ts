import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: DON'T INSULT MY INTELLIGENCE Whenever one of your characters challenges another character, gain 1 lore.
export default class ShereKhanMenacingPredator extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '126_ROF',
            internalName: 'shere khan_menacing predator',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[DON\'T INSULT MY INTELLIGENCE] Whenever one of your characters challenges another character, gain 1 lore.',
            when: {
                onAttackDeclared: (event, context) =>
                    event.attack.attacker.owner === context.source.owner &&
                    event.attack.getAllTargets()?.some((target) => target.isCharacter()),
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore({
                loreAmount: 1,
                type: GainLoreType.Other,
            }),
        });
    }
}
