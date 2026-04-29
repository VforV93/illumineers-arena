import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


// rules_text: <Shift> 4 {I} (You may pay 4 {I} to play this on top of one of your characters named Syndrome.) \Got Me Monologuing!\ Whenever this character quests, return a Robot character card from your discard to your hand. Then, you may play or shift a Robot character with cost 8 or less for free.

export default class SyndromeOutForRevenge extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '172_WIL',
            internalName: 'syndrome_out for revenge',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[Got Me Monologuing!] Whenever this character quests, return a Robot character card from your discard to your hand. Then, you may play or shift a Robot character with cost 8 or less for free.',
            targetResolver: {
                zoneFilter: ZoneName.Discard,
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                cardCondition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Robot),
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
            then: {
                title: 'Play or shift a Robot character with cost 8 or less for free.',
                immediateEffect: AbilityHelper.immediateEffects.selectCard({
                    activePromptTitle: 'Play or shift a Robot character with cost 8 or less for free?',
                    canChooseNoCards: true,
                    zoneFilter: [ZoneName.Hand, ZoneName.Discard],
                    cardTypeFilter: CardType.Character,
                    controller: RelativePlayer.Self,
                    cardCondition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Robot) && card.hasCost() && card.cost <= 8,
                    immediateEffect: AbilityHelper.immediateEffects.playCardFromHandOrShift({
                        playAsType: CardType.Character,
                        adjustCost: { costAdjustType: CostAdjustType.Free },
                    }),
                }),
            },
        });
    }
}
