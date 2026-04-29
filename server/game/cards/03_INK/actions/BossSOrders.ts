import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, KeywordName, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Chosen character gains Support this turn. (Whenever they quest, you may add their to another chosen character's this turn.)
// flavor_text: Snoops! I know you can look harder! Find me that lore! —Madame Medusa

export default class BossSOrders extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '25_INK',
            internalName: 'boss\'s orders',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Chosen character gains Support this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.target,
                    effect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Support),
                })),
            },
        });
    }
}
