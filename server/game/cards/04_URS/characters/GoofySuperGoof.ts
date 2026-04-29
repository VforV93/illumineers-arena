import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Rush (This character can challenge the turn they're played.) SUPER PEANUT POWERS Whenever this character challenges another character, gain 2 lore.
// flavor_text: Never underestimate the power of a Goof.

export default class GoofySuperGoof extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '107_URS',
            internalName: 'goofy_super goof',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[SUPER PEANUT POWERS] Whenever this character challenges another character, gain 2 lore.',
            when: {
                onAttackDeclared: (event, context) =>
                    event.attack.attacker === context.source &&
                    event.attack.targets[0]?.isCharacter(),
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore({ loreAmount: 2, type: GainLoreType.Other }),
        });
    }
}
