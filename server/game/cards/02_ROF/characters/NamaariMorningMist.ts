import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Bodyguard (This character may enter play exerted. An opposing character who challenges one of your characters must choose one with Bodyguard if able.) BLADES This character can challenge ready characters.

export default class NamaariMorningMist extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '189_ROF',
            internalName: 'namaari_morning mist',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[BLADES] This character can challenge ready characters.',
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.canAttackReadyCharacters(),
        });
    }
}
