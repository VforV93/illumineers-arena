import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class PumbaaWinterWarthog extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '4_WSP',
            internalName: 'pumbaa_winter warthog'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[SHAKE THINGS UP] When you play this character, each opponent chooses and discards a card.',
            immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                target: context.player.opponent,
                amount: 1
            }))
        });
    }
}
