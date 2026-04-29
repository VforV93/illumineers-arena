import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, DamageCounterType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Deal 1 damage to each opposing character. You may banish chosen location.
// flavor_text: A little snow never hurt anyone. That big rock, however...

export default class Avalanche extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '195_URS',
            internalName: 'avalanche',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Deal 1 damage to each opposing character. You may banish chosen location.',
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => [
                AbilityHelper.immediateEffects.damageCounter(() => ({
                    type: DamageCounterType.Add,
                    amount: 1,
                    target: context.player.opponent.getPlayCharacters(),
                })),
                AbilityHelper.immediateEffects.selectCard({
                    activePromptTitle: 'You may banish a location.',
                    optional: true,
                    cardTypeFilter: CardType.Location,
                    controller: WildcardRelativePlayer.Any,
                    zoneFilter: ZoneName.Location,
                    immediateEffect: AbilityHelper.immediateEffects.defeat(),
                }),
            ]),
        });
    }
}
