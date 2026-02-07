import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';


export default class MedalOfHeroes extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '165_SSK',
            internalName: 'medal of heroes',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[CONGRATULATIONS, SOLDIER] <EXERT>, 2 <INK_COST> — Chosen character of yours gets +2 <LORE> this turn.',
            cost: [
                AbilityHelper.costs.defeatSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(2)
            ],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    effect: AbilityHelper.ongoingEffects.modifyStats({
                        strength: 0,
                        willpower: 0,
                        lore: 2,
                        moveCost: 0,
                        singerValue: 0
                    })
                })
            }
        });
    }
}
