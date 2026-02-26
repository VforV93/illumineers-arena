// rules_text: EXTRACT OF EMERALD 2 , Banish this item — Your characters gain Ward until the start of your next turn. (Opponents can't choose them except to challenge.)

import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { KeywordName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class Obscurosphere extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '99_SSK',
            internalName: 'obscurosphere',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[EXTRACT OF EMERALD] 2 <INK_COST>, Banish this item — Your characters gain Ward until the start of your next turn.',
            cost: [
                AbilityHelper.costs.abilityActivationResourceCost(2),
                AbilityHelper.costs.defeatSelf()
            ],
            immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                target: context.source.owner.getPlayCharacters(),
                effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Ward }),
                targetPlayer: context.source.owner
            }))
        });
    }
}
