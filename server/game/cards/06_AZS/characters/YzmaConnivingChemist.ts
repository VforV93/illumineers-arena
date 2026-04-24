import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class YzmaConnivingChemist extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '56_AZS',
            internalName: 'yzma_conniving chemist',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[FEEL THE POWER] <EXERT> — If you have fewer than 3 cards in your hand, draw until you have 3 cards in your hand.',
            cost: AbilityHelper.costs.exhaustSelf(),
            immediateEffect: AbilityHelper.immediateEffects.draw((context) => ({ amount: Math.max(0, 3 - context.player.hand.length) }))
        });
    }
}