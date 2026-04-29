import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType } from '../../../core/Constants';
import * as AbilityLimit from '../../../core/ability/AbilityLimit';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: LIFE GIVER — You pay 2 less for the next character you play this turn.
// flavor_text: It's what's keeping you—all of Atlantis—alive! —Milo Thatch

export default class HeartOfAtlantis extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '30_INK',
            internalName: 'heart of atlantis',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[LIFE GIVER] <EXERT> — You pay 2 less for the next character you play this turn.',
            cost: AbilityHelper.costs.exhaustSelf(),
            immediateEffect: AbilityHelper.immediateEffects.forThisPhasePlayerEffect({
                ongoingEffectDescription: 'discount the next character played by',
                ongoingEffectTargetDescription: 'them',
                effect: AbilityHelper.ongoingEffects.decreaseCost({
                    cardTypeFilter: CardType.Character,
                    limit: AbilityLimit.perRound(1),
                    amount: 2,
                }),
            }),
        });
    }
}
