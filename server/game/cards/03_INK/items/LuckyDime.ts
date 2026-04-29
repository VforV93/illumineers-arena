import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, GainLoreType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: NUMBER ONE , 2 — Choose a character of yours and gain lore equal to their.
// flavor_text: This one simple coin changed Scrooge's life forever.

export default class LuckyDime extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '165_INK',
            internalName: 'lucky dime',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[NUMBER ONE] <EXERT>, 2 <INK_COST> — Choose a character of yours and gain lore equal to their lore value.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(2),
            ],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.gainLore((context) => ({
                    loreAmount: context.target?.getQuestValue() ?? 0,
                    type: GainLoreType.Other,
                })),
            },
        });
    }
}
