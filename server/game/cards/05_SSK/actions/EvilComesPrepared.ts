// rules_text: Ready chosen character of yours. They can't quest for the rest of this turn. If a Villain character is chosen, gain 1 lore.

import AbilityHelper from '../../../AbilityHelper';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { ActionCard } from '../../../core/card/ActionCard';
import { AbilityRestriction, CardType, GainLoreType, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';

export default class EvilComesPrepared extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '128_SSK',
            internalName: 'evil comes prepared',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Ready chosen character of yours. They can\'t quest for the rest of this turn. If a Villain character is chosen, gain 1 lore.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.sequential([
                    AbilityHelper.immediateEffects.ready(),
                    AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                        target: context.target,
                        effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest })
                    }))
                ])
            },
            ifYouDo: (context) => ({
                title: 'If a Villain character is chosen, gain 1 lore.',
                immediateEffect: AbilityHelper.immediateEffects.conditional(() => ({
                    condition: () => context.target.isCharacter() && context.target.hasSomeSubtype(Subtype.Villain),
                    onTrue: AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other }),
                    onFalse: AbilityHelper.immediateEffects.noAction()
                }))
            })
        });
    }
}
