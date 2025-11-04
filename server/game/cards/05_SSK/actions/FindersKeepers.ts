import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';

export default class FindersKeepers extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '60_SSK',
            internalName: 'finders keepers',
        };
    }

    public override setupCardAbilities () {
        this.setActionAbility({
            title: 'Draw 3 cards.',
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 3 })
        });
    }
}