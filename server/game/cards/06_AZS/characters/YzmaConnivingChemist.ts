import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

export default class YzmaConnivingChemist extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '56_AZS',
            internalName: 'yzma_conniving chemist',
        };
    }

    public override setupCardAbilities(registrar) {
        registrar.addActionAbility({
            title: '[FEEL THE POWER] — <EXERT>',
            cost: AbilityHelper.costs.exhaustSelf(),
            immediateEffect: AbilityHelper.immediateEffects.draw((context) => ({ amount: Math.max(0, 3 - context.player.hand.length) }))
        });
    }
}