import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType } from '../../../core/Constants';

export default class FireTheCannons extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '197_TFC',
            internalName: 'fire the cannons!',
        };
    }

    public override setupCardAbilities (registrar) {
        registrar.setActionAbility({
            title: 'Deal 2 damage to chosen character.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 2 })
            }
        });
    }
}