import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: , 2 — Chosen character gets +1 {S} this turn for each 1 damage on them.
// flavor_text: Whoso pulleth out this sword of this stone and anvil is rightwise king born of England.

export default class SwordInTheStone extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '136_ROF',
            internalName: 'sword in the stone',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '<EXERT>, 2 <INK_COST> — Chosen character gets +1 <STRENGTH> this turn for each 1 damage on them.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(2),
            ],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.target,
                    effect: AbilityHelper.ongoingEffects.modifyStats((card) => ({
                        strength: card.isCharacter() ? (card.damage ?? 0) : 0,
                        willpower: 0,
                        lore: 0,
                        moveCost: 0,
                        singerValue: 0,
                    })),
                })),
            },
        });
    }
}
