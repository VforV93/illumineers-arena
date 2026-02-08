import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MickeyMouseDetective extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '154_TFC',
            internalName: 'mickey mouse_detective',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[GET A CLUE] When you play this character, you may put the top card of your deck into your inkwell facedown and exerted.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.inkCard((context) => ({ target: context.player.getTopCardOfDeck() }))
        });
    }
}
