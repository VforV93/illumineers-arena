import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: PERCEPTIVE PARTNER While you have a character named Pascal in play, this character gains Ward.
// flavor_text: Pascal! A new flower for the wall!

export default class RapunzelAppreciativeArtist extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '153_URS',
            internalName: 'rapunzel_appreciative artist',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[PERCEPTIVE PARTNER] While you have a character named Pascal in play, this character gains Ward.',
            matchTarget: (card, context) => card === context.source,
            condition: (context) =>
                context.source.controller.hasCardInPlayWithTitle('Pascal', CardType.Character),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Ward),
        });
    }
}
