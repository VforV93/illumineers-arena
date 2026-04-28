// rules_text: POWERING UP This item enters play exerted. SAPPHIRE LIGHT <EXERT>, 2 , Banish one of your items — Gain 2 lore.

import AbilityHelper from '../../../AbilityHelper';
import type { IPlayCardActionProperties } from '../../../core/ability/PlayCardAction';
import { PlayItemAction } from '../../../actions/PlayItemAction';
import { ItemCard } from '../../../core/card/ItemCard';
import { GainLoreType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class SapphireChromicon extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '168_SSK',
            internalName: 'sapphire chromicon',
        };
    }

    public override buildPlayCardAction(properties: IPlayCardActionProperties) {
        return new PlayItemAction(this.game, this, {
            ...properties,
            entersExerted: true,
        });
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        this.addPrintedTextAbility({ name: '[POWERING UP]', text: 'This item enters play exerted.' });
        registrar.addActionAbility({
            title: '[SAPPHIRE LIGHT] <EXERT>, 2 <INK_COST>, Banish one of your items — Gain 2 lore.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(2),
                AbilityHelper.costs.defeat({ zoneFilter: ZoneName.Item, controller: RelativePlayer.Self })
            ],
            immediateEffect: AbilityHelper.immediateEffects.gainLore({
                type: GainLoreType.Other,
                loreAmount: 2,
            })
        });
    }
}
