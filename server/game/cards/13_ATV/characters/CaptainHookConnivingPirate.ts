import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Have At You\ Whenever this character challenges another character, gain 1 lore.
// flavor_text: “Smee! We have some uninvited guests—time to show them our famed hospitality.”

export default class CaptainHookConnivingPirate extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '130_ATV',
            internalName: 'captain hook_conniving pirate',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[Have At You] Whenever this character challenges another character, gain 1 lore.',
            when: {
                onAttackDeclared: (event, context) =>
                    event.attack.attacker === context.source &&
                    event.attack.targets[0]?.isCharacter(),
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other }),
        });
    }
}
