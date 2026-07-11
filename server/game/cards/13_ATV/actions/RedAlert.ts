import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, GainLoreType, Subtype, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Banish chosen character with 3 {S} or less. If you have a Monster character in play, chosen opponent loses 1 lore.
// flavor_text: “Please remain calm. This is not a drill.” —CDA Agent

export default class RedAlert extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '135_ATV',
            internalName: 'red alert',
        };
    }

    public override setupCardAbilities (registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Banish chosen character with 3 <STRENGTH> or less. If you have a Monster character in play, chosen opponent loses 1 lore.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                cardCondition: (card) => card.isCharacter() && card.getStrength() <= 3,
                immediateEffect: AbilityHelper.immediateEffects.sequential([
                    AbilityHelper.immediateEffects.defeat(),
                    AbilityHelper.immediateEffects.conditional((context) => ({
                        condition: () => context.player.hasSomePlayCharacter({ condition: (c) => c.hasSomeSubtype(Subtype.Monster) }),
                        onTrue: AbilityHelper.immediateEffects.gainLore((ctx) => ({ target: ctx.player.opponent, loreAmount: -1, type: GainLoreType.Other })),
                        onFalse: AbilityHelper.immediateEffects.noAction(),
                    })),
                ]),
            },
        });
    }
}
