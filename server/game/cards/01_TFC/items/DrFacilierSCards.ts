import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType } from '../../../core/Constants';
import * as AbilityLimit from '../../../core/ability/AbilityLimit';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: THE CARDS WILL TELL — You pay 1 less for the next action you play this turn.
// flavor_text: Take a little trip into your future with me! —Dr. Facilier

export default class DrFacilierSCards extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '101_TFC',
            internalName: 'dr. facilier\'s cards',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[THE CARDS WILL TELL] <EXERT> — You pay 1 less for the next action you play this turn.',
            cost: AbilityHelper.costs.exhaustSelf(),
            immediateEffect: AbilityHelper.immediateEffects.forThisPhasePlayerEffect({
                ongoingEffectDescription: 'discount the next action played by',
                ongoingEffectTargetDescription: 'them',
                effect: AbilityHelper.ongoingEffects.decreaseCost({
                    cardTypeFilter: CardType.Action,
                    limit: AbilityLimit.perRound(1),
                    amount: 1,
                }),
            }),
        });
    }
}
