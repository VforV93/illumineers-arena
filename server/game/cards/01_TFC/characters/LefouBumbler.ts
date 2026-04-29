import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: LOYAL If you have a character named Gaston in play, you pay 1 less to play this character.
// flavor_text: You need a good toady to be a proper bad guy.

export default class LefouBumbler extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '8_TFC',
            internalName: 'lefou_bumbler',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addDecreaseCostAbility({
            title: '[LOYAL] If you have a character named Gaston in play, you pay 1 less to play this character.',
            condition: (context) => context.player.hasCardInPlayWithTitle('Gaston', CardType.Character),
            amount: 1,
        });
    }
}
