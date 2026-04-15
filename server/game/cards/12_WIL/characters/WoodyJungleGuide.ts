import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class WoodyJungleGuide extends CharacterCard {
    protected override getImplementationId () {
        return { id: '15_WIL', internalName: 'woody_jungle guide' };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[Let\'s Get Movin\'] Whenever this character quests, draw a card. Then, you may play a character with cost 2 or less for free.',
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.draw({ amount: 1 }),
                AbilityHelper.immediateEffects.optional({
                    title: 'Play a character with cost 2 or less for free?',
                    playerChoosingOptional: RelativePlayer.Self,
                    innerSystem: AbilityHelper.immediateEffects.selectCard({
                        zoneFilter: ZoneName.Hand, cardTypeFilter: CardType.Character,
                        cardCondition: (card) => card.hasCost() && card.cost <= 2,
                        immediateEffect: AbilityHelper.immediateEffects.playCardFromHand({ playAsType: CardType.Character, adjustCost: { costAdjustType: CostAdjustType.Free } }),
                    }),
                }),
            ]),
        });
        registrar.addConstantAbility({
            title: '[Everyone Gather \'Round] Your other Toy characters get +1 <WILLPOWER>.',
            matchTarget: (card, context) => card.isCharacter() && card !== context.source && card.controller === context.source.controller && card.hasSomeSubtype(Subtype.Toy),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({ strength: 0, willpower: 1, lore: 0, moveCost: 0, singerValue: 0 }),
        });
    }
}
