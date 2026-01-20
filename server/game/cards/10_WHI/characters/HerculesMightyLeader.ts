import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityType, DamageModificationType, RelativePlayer, Subtype } from '../../../core/Constants';
import { DamageSourceType } from '../../../IDamageOrDefeatSource';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class HerculesMightyLeader extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '118_WHI',
            internalName: 'hercules_mighty leader',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addDamageModificationAbility({
            title: 'Prevent all damage that would be dealt to it by card abilities',
            modificationType: DamageModificationType.PreventAll,
            damageOfType: DamageSourceType.Ability
        });

        registrar.addDamageModificationAbility({
            title: 'Prevent all damage that would be dealt to it when challenging',
            modificationType: DamageModificationType.PreventAll,
            onlyFromPlayer: RelativePlayer.Self,
            damageOfType: DamageSourceType.Attack
        });

        registrar.addConstantAbility({
            title: '[EVER VALIANT] While this character is exerted, your other Hero characters can\'t be dealt damage unless they\'re being challenged.',
            condition: (context) => context.source.exerted,
            matchTarget: (card, context) => card.owner === context.source.owner && card !== context.source && card.isCharacter() && card.hasSomeSubtype(Subtype.Hero),
            ongoingEffect: AbilityHelper.ongoingEffects.gainDamageModificationAbility({
                title: '[EVER VIGILANT] This character can\'t be dealt damage unless he\'s being challenged',
                type: AbilityType.DamageModification,
                modificationType: DamageModificationType.PreventAll,
                damageOfType: DamageSourceType.Ability
            })
        });

        registrar.addConstantAbility({
            title: '[EVER VALIANT] While this character is exerted, your other Hero characters can\'t be dealt damage unless they\'re being challenged.',
            condition: (context) => context.source.exerted,
            matchTarget: (card, context) => card.owner === context.source.owner && card !== context.source && card.isCharacter() && card.hasSomeSubtype(Subtype.Hero),
            ongoingEffect: AbilityHelper.ongoingEffects.gainDamageModificationAbility({
                title: '[EVER VIGILANT] This character can\'t be dealt damage unless he\'s being challenged',
                type: AbilityType.DamageModification,
                modificationType: DamageModificationType.PreventAll,
                onlyFromPlayer: RelativePlayer.Self,
                damageOfType: DamageSourceType.Attack
            })
        });
    }
}