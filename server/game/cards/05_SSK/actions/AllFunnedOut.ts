// rules_text: Put chosen character of yours into your inkwell facedown and exerted.

import AbilityHelper from '../../../AbilityHelper';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

export default class AllFunnedOut extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '164_SSK',
            internalName: 'all funned out',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Put chosen character of yours into your inkwell facedown and exerted.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.inkCard()
            }
        });
    }
}
