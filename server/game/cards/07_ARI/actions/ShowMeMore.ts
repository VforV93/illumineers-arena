import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';

export default class ShowMeMore extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '82_ARI',
            internalName: 'show me more!',
        };
    }

    public override setupCardAbilities (registrar) {
        registrar.setActionAbility({
            title: 'Each player draws 3 cards.',
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                return [
                    AbilityHelper.immediateEffects.draw({ amount: 3, target: context.player }),
                    AbilityHelper.immediateEffects.draw({ amount: 3, target: context.player.opponent })
                ];
            })
        });
    }
}

