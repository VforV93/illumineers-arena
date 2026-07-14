import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Miraculous Protection\ Whenever you remove damage from one of your characters, you may ready them. If you do, they can't quest or challenge for the rest of this turn.

export default class MirabelMadrigalFamilyGuardian extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '25_ATV',
            internalName: 'mirabel madrigal_family guardian',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[Miraculous Protection] Whenever you remove damage from one of your characters, you may ready them. If you do, they can\'t quest or challenge for the rest of this turn.',
            optional: true,
            when: {
                onDamageHealed: (event, context) =>
                    event.isRemoving &&
                    event.card?.isCharacter() &&
                    event.card.controller === context.source.controller,
            },
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => [
                AbilityHelper.immediateEffects.ready({ target: context.event.card }),
                AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    target: context.event.card,
                    effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest }),
                }),
                AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    target: context.event.card,
                    effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Attack }),
                }),
            ]),
        });
    }
}
