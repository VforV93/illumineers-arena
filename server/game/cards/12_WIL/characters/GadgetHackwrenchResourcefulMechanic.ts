import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class GadgetHackwrenchResourcefulMechanic extends CharacterCard {
    protected override getImplementationId () {
        return { id: '145_WIL', internalName: 'gadget hackwrench_resourceful mechanic' };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Time to Tinker] When you play this character, you may play an item with cost 3 or less for free.',
            targetResolver: {
                canChooseNoCards: true, zoneFilter: ZoneName.Hand, cardTypeFilter: CardType.Item,
                cardCondition: (card) => card.hasCost() && card.cost <= 3,
                immediateEffect: AbilityHelper.immediateEffects.playCardFromHand({ playAsType: CardType.Item, adjustCost: { costAdjustType: CostAdjustType.Free } }),
            },
        });
        registrar.addConstantAbility({
            title: '[Well Supplied] Your characters with Support get +1 <LORE>.',
            matchTarget: (card, context) => card.isCharacter() && card.controller === context.source.controller && card.hasSomeKeyword(KeywordName.Support),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({ strength: 0, willpower: 0, lore: 1, moveCost: 0, singerValue: 0 }),
        });
    }
}
