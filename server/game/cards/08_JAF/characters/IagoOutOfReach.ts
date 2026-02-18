import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: SELF-PRESERVATION While you have another exerted character in play, this character can't be challenged.
export default class IagoOutOfReach extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '195_JAF',
            internalName: 'iago_out of reach',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[SELF-PRESERVATION] While you have another exerted character in play, this character can\'t be challenged.',
            condition: (context) => context.player.getPlayCharacters().some((c) => c !== context.source && c.exerted),
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.BeAttacked }),
        });
    }
}
