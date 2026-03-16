import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: HELPING HAND Whenever this character quests, you may play an Ally character with cost 3 or less for free. PUT IN THE EFFORT While this character is exerted, your Ally characters get +1.

export default class AladdinResearchAssistant extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '197_ARI',
            internalName: 'aladdin_research assistant',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[HELPING HAND] Whenever this character quests, you may play an Ally character with cost 3 or less for free.',
            immediateEffect: AbilityHelper.immediateEffects.selectCard({
                canChooseNoCards: true,
                zoneFilter: ZoneName.Hand,
                controller: RelativePlayer.Self,
                cardTypeFilter: CardType.Character,
                cardCondition: (card) => card.hasSomeSubtype(Subtype.Ally) && card.hasCost() && card.cost <= 3,
                immediateEffect: AbilityHelper.immediateEffects.playCardFromHand({
                    playAsType: CardType.Character,
                    adjustCost: { costAdjustType: CostAdjustType.Free }
                })
            })
        });

        registrar.addConstantAbility({
            title: '[PUT IN THE EFFORT] While this character is exerted, your Ally characters get +1<STRENGTH>.',
            condition: (context) => (context.source as CharacterCard).exerted === true,
            matchTarget: (card, context) =>
                card.owner === context.source.owner &&
                card.isCharacter() &&
                card.hasSomeSubtype(Subtype.Ally),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 1,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0
            })
        });
    }
}
