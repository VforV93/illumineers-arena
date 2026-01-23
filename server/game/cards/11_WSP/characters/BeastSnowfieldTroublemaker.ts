import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { AbilityType, DamageModificationType } from '../../../core/Constants';
import { DamageSourceType } from '../../../IDamageOrDefeatSource';

export default class BeastSnowfieldTroublemaker extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '118_WSP',
            internalName: 'beast_snowfield troublemaker'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[DYNAMIC MANEUVER] Whenever this character challenges another character, if he\'s at a location, he takes no damage from the challenge.',
            condition: (context) => context.source.isInPlay() && context.source.isAttacking() && context.source.isInAnyLocation(),
            ongoingEffect: AbilityHelper.ongoingEffects.gainDamageModificationAbility({
                title: 'he takes no damage from the challenge.',
                type: AbilityType.DamageModification,
                modificationType: DamageModificationType.PreventAll,
                damageOfType: DamageSourceType.Attack
            })
        });
    }
}