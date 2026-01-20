import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityType, DamageType, Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class RafikiMysticalFighter extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '54_INK',
            internalName: 'rafiki_mystical fighter',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[ANCIENT SKILLS] Whenever he challenges a Hyena character, this character takes no damage from the challenge.',
            when: {
                onAttackDeclared: (event, context) =>
                    event.attack.attacker === context.source &&
                    event.attack.targets.some((target) => target.isCharacter() && target.hasSomeSubtype(Subtype.Hyena))
            },
            immediateEffect: AbilityHelper.immediateEffects.forThisAttackCardEffect((context) => ({
                target: context.source,
                effect: AbilityHelper.ongoingEffects.gainAbility({
                    title: 'Prevent all combat damage that would be dealt to this unit',
                    type: AbilityType.ReplacementEffect,
                    when: {
                        onDamageDealt: (event, context) =>
                            event.card === context.source && event.type === DamageType.Challenge
                    }
                }),
            })),
        });
    }
}