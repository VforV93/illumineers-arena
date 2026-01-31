import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class VixeyForestFriend extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '86_WSP',
            internalName: 'vixey_forest friend'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addDecreaseCostAbility({
            title: '[SHOWIN\' UP] If you have a character named Tod in play, you pay 1<INK_COST> less to play this character.',
            condition: (context) => context.player.hasCardInPlayWithTitle('Tod', CardType.Character),
            amount: 1
        });
    }
}
