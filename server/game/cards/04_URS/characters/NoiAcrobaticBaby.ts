import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityType, DamageModificationType } from '../../../core/Constants';
import { DamageSourceType } from '../../../IDamageOrDefeatSource';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: FANCY FOOTWORK Whenever you play an action, this character takes no damage from challenges this turn.
// flavor_text: Fortune favors the bold—no matter how small.

export default class NoiAcrobaticBaby extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '119_URS',
            internalName: 'noi_acrobatic baby',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[FANCY FOOTWORK] Whenever you play an action, this character takes no damage from challenges this turn.',
            when: {
                onCardPlayed: (event, context) =>
                    event.card.controller === context.source.controller &&
                    event.card.isAction(),
            },
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.source,
                effect: AbilityHelper.ongoingEffects.gainDamageModificationAbility({
                    title: 'This character takes no damage from challenges this turn.',
                    type: AbilityType.DamageModification,
                    modificationType: DamageModificationType.PreventAll,
                    damageOfType: DamageSourceType.Attack,
                }),
            })),
        });
    }
}
