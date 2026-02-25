// rules_text: Banish chosen character of yours to banish chosen character.

import AbilityHelper from '../../../AbilityHelper';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, RelativePlayer, WildcardRelativePlayer, WildcardZoneName, ZoneName } from '../../../core/Constants';

export default class GlimmerVsGlimmer extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '130_SSK',
            internalName: 'glimmer vs glimmer',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Banish chosen character of yours to banish chosen character.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.defeat()
            },
            ifYouDo: {
                title: 'Banish chosen character.',
                targetResolver: {
                    cardTypeFilter: CardType.Character,
                    controller: WildcardRelativePlayer.Any,
                    zoneFilter: WildcardZoneName.AnyPlay,
                    immediateEffect: AbilityHelper.immediateEffects.defeat()
                }
            }
        });
    }
}
