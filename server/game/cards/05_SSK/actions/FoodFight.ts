// rules_text: Your characters gain ", 1 — Deal 1 damage to chosen character" this turn.

import AbilityHelper from '../../../AbilityHelper';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { ActionCard } from '../../../core/card/ActionCard';
import { AbilityType, CardType, WildcardRelativePlayer, WildcardZoneName } from '../../../core/Constants';

export default class FoodFight extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '199_SSK',
            internalName: 'food fight!',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Your characters gain "<EXERT>, 1 <INK_COST> — Deal 1 damage to chosen character" this turn.',
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.player.getPlayCharacters(),
                effect: AbilityHelper.ongoingEffects.gainAbility({
                    title: '<EXERT>, 1 <INK_COST> — Deal 1 damage to chosen character.',
                    type: AbilityType.Effect,
                    cost: [
                        AbilityHelper.costs.exhaustSelf(),
                        AbilityHelper.costs.abilityActivationResourceCost(1)
                    ],
                    targetResolver: {
                        cardTypeFilter: CardType.Character,
                        controller: WildcardRelativePlayer.Any,
                        zoneFilter: WildcardZoneName.AnyPlay,
                        immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 1 })
                    }
                })
            }))
        });
    }
}
