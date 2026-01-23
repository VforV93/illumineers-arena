import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { CardType, KeywordName } from '../../../core/Constants';

export default class StitchHighBadnessLevel extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '185_WSP',
            internalName: 'stitch_high badness level',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[AMPED UP] While you have a character named Lilo in play, this character gains Challenger +3.',
            condition: (context) => context.player.hasCardInPlayWithTitle('Lilo', CardType.Character),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Challenger, amount: 3 })
        });
    }
}

