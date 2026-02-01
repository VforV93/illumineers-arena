import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class TheTerrorThatFlapsInTheNight extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '197_WSP',
            internalName: 'the terror that flaps in the night',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Deal 2 damage to chosen opposing character. If you have a character named Darkwing Duck in play, deal 3 damage instead.',
            targetResolver: {
                controller: RelativePlayer.Opponent,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.damage((context) => ({
                    amount: context.player.hasCardInPlayWithTitle('Darkwing Duck', CardType.Character) ? 3 : 2
                }))
            }
        });
    }
}

