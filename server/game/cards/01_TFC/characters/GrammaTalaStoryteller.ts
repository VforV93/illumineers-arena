import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: I WILL BE WITH YOU When this character is banished, you may put this card into your inkwell facedown and exerted.
// flavor_text: Moana: Is there something you want to tell me? Gramma Tala: Is there something you want to hear?

export default class GrammaTalaStoryteller extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '146_TFC',
            internalName: 'gramma tala_storyteller',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenDefeatedAbility({
            title: '[I WILL BE WITH YOU] When this character is banished, you may put this card into your inkwell facedown and exerted.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.inkCard((context) => ({
                target: context.source,
            })),
        });
    }
}
