import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class NickWildeSlyFox extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '150_AZS',
            internalName: 'nick wilde_sly fox',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[YOU CAN\'T TOUCH ME] While you have an item in play, this character can\'t be challenged.',
            condition: (context) => context.player.hasSomePlayItem(),
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.BeAttacked }),
        });
    }
}
