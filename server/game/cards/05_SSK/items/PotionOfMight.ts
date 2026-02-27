// rules_text: VILE CONCOCTION 1 , Banish this item — Chosen character gets +3 <STRENGTH> this turn. If a Villain character is chosen, they get +4 <STRENGTH> instead.

import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, Subtype, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class PotionOfMight extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '132_SSK',
            internalName: 'potion of might',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[VILE CONCOCTION] 1 <INK_COST>, Banish this item — Chosen character gets +3 <STRENGTH> this turn. If a Villain character is chosen, they get +4 <STRENGTH> instead.',
            cost: [
                AbilityHelper.costs.abilityActivationResourceCost(1),
                AbilityHelper.costs.defeatSelf()
            ],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.target,
                    effect: AbilityHelper.ongoingEffects.modifyStats({
                        strength: context.target.isCharacter() && context.target.hasSomeSubtype(Subtype.Villain) ? 4 : 3,
                        willpower: 0,
                        lore: 0,
                        moveCost: 0,
                        singerValue: 0
                    })
                }))
            }
        });
    }
}
