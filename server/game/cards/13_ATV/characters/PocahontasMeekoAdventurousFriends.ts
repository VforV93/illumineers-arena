import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: <Shift> 2 {I} (You may pay 2 {I} to play this on top of one of your characters named Pocahontas or Meeko.) <Evasive> \Welcome Return\ Whenever this character quests, you may return chosen character of yours with cost 1 to your hand. If you do, you may play a character with cost 1 for free.

export default class PocahontasMeekoAdventurousFriends extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '27_ATV',
            internalName: 'pocahontas & meeko_adventurous friends',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[Welcome Return] Whenever this character quests, you may return chosen character of yours with cost 1 to your hand. If you do, you may play a character with cost 1 for free.',
            optional: true,
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                cardCondition: (card) => card.hasCost() && card.cost === 1,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
            ifYouDo: () => ({
                title: 'You may play a character with cost 1 for free.',
                immediateEffect: AbilityHelper.immediateEffects.optional({
                    title: 'Play a character with cost 1 for free?',
                    playerChoosingOptional: RelativePlayer.Self,
                    innerSystem: AbilityHelper.immediateEffects.selectCard({
                        zoneFilter: ZoneName.Hand,
                        cardTypeFilter: CardType.Character,
                        controller: RelativePlayer.Self,
                        cardCondition: (card) => card.hasCost() && card.cost === 1,
                        immediateEffect: AbilityHelper.immediateEffects.playCardFromHand({
                            playAsType: CardType.Character,
                            adjustCost: { costAdjustType: CostAdjustType.Free },
                        }),
                    }),
                }),
            }),
        });
    }
}
