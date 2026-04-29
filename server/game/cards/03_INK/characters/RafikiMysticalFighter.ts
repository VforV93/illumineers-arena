import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityType, DamageModificationType, Subtype } from '../../../core/Constants';
import { DamageSourceType } from '../../../IDamageOrDefeatSource';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Challenger +3 (While challenging, this character gets +3.) ANCIENT SKILLS Whenever he challenges a Hyena character, this character takes no damage from the challenge.

export default class RafikiMysticalFighter extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '54_INK',
            internalName: 'rafiki_mystical fighter',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[ANCIENT SKILLS] Whenever he challenges a Hyena character, this character takes no damage from the challenge.',
            when: {
                onAttackDeclared: (event, context) =>
                    event.attack.attacker === context.source &&
                    event.attack.targets.some((target) => target.isCharacter() && target.hasSomeSubtype(Subtype.Hyena)),
            },
            immediateEffect: AbilityHelper.immediateEffects.forThisAttackCardEffect((context) => ({
                target: context.source,
                effect: AbilityHelper.ongoingEffects.gainDamageModificationAbility({
                    title: 'Prevent all challenge damage that would be dealt to this character',
                    type: AbilityType.DamageModification,
                    modificationType: DamageModificationType.PreventAll,
                    damageOfType: DamageSourceType.Attack,
                }),
            })),
        });
    }
}
