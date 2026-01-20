import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';

export default class BendToMyWill extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '93_AZS',
            internalName: 'bend to my will'
        };
    }

    public override setupCardAbilities(registrar) {
        registrar.setActionAbility({
            title: 'Each opponent discards all cards in their hand.',
            immediateEffect: AbilityHelper.immediateEffects.discardEntireHand((context) => ({
                target: context.player.opponent
            }))
        });
    }
}
