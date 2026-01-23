import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class GantuHamstervielsAccomplice extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '176_WSP',
            internalName: 'gantu_hamsterviel\'s accomplice'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[EASY TARGET] When you play this character, chosen opponent reveals their hand and discards a card of your choice.',
            immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand(
                (context) => ({
                    target: context.player,
                    amount: 1
                })
            )
        });
    }
}
