import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class UrsulaDeceiver extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '90_INK',
            internalName: 'ursula_deceiver'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[YOU\'LL NEVER EVEN MISS IT] When you play this character, chosen opponent reveals their hand and discards a song card of your choice.',
            immediateEffect: AbilityHelper.immediateEffects.lookAtAndSelectCard((context) => ({
                target: context.player.opponent.hand,
                canChooseFewer: false,
                immediateEffect: AbilityHelper.immediateEffects.discardSpecificCard(),
                cardCondition: (card) => card.isSong()
            }))
        });
    }
}
