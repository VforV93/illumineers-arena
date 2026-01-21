import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, KeywordName, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class Inkrunner extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '169_WHI',
            internalName: 'inkrunner',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[PREFLIGHT CHECK] When you play this item, draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.draw()
        });

        registrar.addActionAbility({
            title: '[READY TO RIDE] <EXERT>, <INK_COST> 1 — Chosen character gains Alert this turn.',
            cost: [AbilityHelper.costs.exhaustSelf(), AbilityHelper.costs.abilityActivationResourceCost(1)],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Alert })
                })
            }
        });
    }
}
