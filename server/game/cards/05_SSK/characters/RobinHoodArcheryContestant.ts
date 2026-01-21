import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class RobinHoodArcheryContestant extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '77_SSK',
            internalName: 'robin hood_archery contestant',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[TRICK SHOT] When you play this character, if an opponent has a damaged character in play, gain 1 lore.',
            immediateEffect: AbilityHelper.immediateEffects.conditional({
                condition: (context) => context.player.opponent.hasSomePlayCharacter({ condition: (card) => card.damage > 0 }),
                onTrue: AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other }),
                onFalse: AbilityHelper.immediateEffects.noAction()
            })
        });
    }
}
