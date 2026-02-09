import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class PleakleyArcticNaturalist extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '18_WSP',
            internalName: 'pleakley_arctic naturalist'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[SIGNS OF LIFE] When you play this character, if you have another Alien character in play, draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.getPlayCharacters().some((card) => card !== context.source && card.hasSomeSubtype(Subtype.Alien)),
                onTrue: AbilityHelper.immediateEffects.draw(),
                onFalse: AbilityHelper.immediateEffects.noAction()
            }))
        });
    }
}
