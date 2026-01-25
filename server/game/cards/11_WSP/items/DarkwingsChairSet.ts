import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class DarkwingsChairSet extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '168_WSP',
            internalName: 'darkwing\'s chair set',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[SECRET ENTRANCE] When you play this item, you may put the top card of your deck into your inkwell facedown and exerted.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.inkCard()
        });

        registrar.addActionAbility({
            title: '[SUDDEN SPIN] <EXERT>, Banish this item — Remove up to 2 damage from chosen character. If a character named Darkwing Duck is chosen, remove up to 4 damage instead.',
            cost: [AbilityHelper.costs.exhaustSelf(), AbilityHelper.costs.defeatSelf()],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong((context) => ({
                    target: context.target,
                    cardCondition: (card, context) => card.isCharacter() && card.damage > 0 && card.uuid === context.target.uuid,
                    amountToDistribute: context.target.title === 'Darkwing Duck' ? 4 : 2,
                    controller: WildcardRelativePlayer.Any,
                    canChooseNoTargets: true,
                    canDistributeLess: true,
                    cardTypeFilter: CardType.Character,
                    maxTargets: 1
                }))
            }
        });
    }
}
