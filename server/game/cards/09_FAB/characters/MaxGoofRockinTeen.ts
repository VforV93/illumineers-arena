import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MaxGoofRockinTeen extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '112_FAB',
            internalName: 'max goof_rockin\' teen',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[I JUST WANNA STAY HOME] This character can\'t move to locations.',
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({
                cannot: AbilityRestriction.MoveToLocation
            })
        });
    }
}