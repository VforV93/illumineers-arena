import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class StitchCarefreeSurfer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '21_TFC',
            internalName: 'stitch_carefree surfer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[OHANA] When you play this character, if you have 2 or more other characters in play, you may draw 2 cards.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.getPlayCharacters().filter((card) => card !== context.source).length >= 2,
                onTrue: AbilityHelper.immediateEffects.draw({ amount: 2 }),
                onFalse: AbilityHelper.immediateEffects.noAction()
            }))
        });
    }
}