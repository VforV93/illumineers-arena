import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityType, DamageModificationType, DamagePreventionScope } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: FIGHT LIKE A BEAR Your characters with 7 or more can't be dealt damage.
// flavor_text: Now, move. That's it. Now give me a big bear growl. Scare me.

export default class BalooOlIronPaws extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '142_ARI',
            internalName: 'baloo_ol\' iron paws',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[FIGHT LIKE A BEAR] Your characters with 7 <STRENGTH> or more can\'t be dealt damage.',
            matchTarget: (card, context) =>
                card.owner === context.source.owner &&
                card.isCharacter() &&
                card.getStrength() >= 7,
            ongoingEffect: AbilityHelper.ongoingEffects.gainDamageModificationAbility({
                title: 'This character can\'t be dealt damage.',
                type: AbilityType.DamageModification,
                modificationType: DamageModificationType.PreventAll,
                damagePreventionScope: DamagePreventionScope.Dealt
            })
        });
    }
}
