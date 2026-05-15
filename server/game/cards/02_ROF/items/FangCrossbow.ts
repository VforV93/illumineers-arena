import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, Subtype, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: CAREFUL AIM , 2 — Chosen character gets -2 this turn. STAY BACK! , Banish this item — Banish chosen Dragon character.

export default class FangCrossbow extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '166_ROF',
            internalName: 'fang crossbow',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[CAREFUL AIM] <EXERT>, 2 <INK_COST> — Chosen character gets -2 <STRENGTH> this turn.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(2),
            ],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.target,
                    effect: AbilityHelper.ongoingEffects.modifyStats({ strength: -2, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
                }))
            }
        });

        registrar.addActionAbility({
            title: '[STAY BACK!] <EXERT>, Banish this item — Banish chosen Dragon character.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.defeatSelf(),
            ],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.hasSomeSubtype(Subtype.Dragon),
                immediateEffect: AbilityHelper.immediateEffects.defeat()
            }
        });
    }
}
