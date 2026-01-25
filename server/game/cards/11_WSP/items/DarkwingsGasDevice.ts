import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class DarkwingsGasDevice extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '169_WSP',
            internalName: 'darkwing\'s gas device',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[BLINDING CLOUD] <EXERT>, 1 <INK_COST> — Chosen character gets -1 <STRENGTH> this turn. If you have a character named Darkwing Duck in play, chosen character gets -2 <STRENGTH> this turn instead.',
            cost: [AbilityHelper.costs.exhaustSelf(), AbilityHelper.costs.abilityActivationResourceCost(1)],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    effect: AbilityHelper.ongoingEffects.modifyStats({
                        strength: context.player.hasCardInPlayWithTitle('Darkwing Duck', CardType.Character) ? -2 : -1,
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
