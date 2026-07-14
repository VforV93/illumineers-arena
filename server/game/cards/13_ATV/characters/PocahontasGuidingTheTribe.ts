import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Stay Close\ When you play this character, you may play a character with cost 1 for free.

export default class PocahontasGuidingTheTribe extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '12_ATV',
            internalName: 'pocahontas_guiding the tribe',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Stay Close] When you play this character, you may play a character with cost 1 for free.',
            immediateEffect: AbilityHelper.immediateEffects.optional({
                title: 'Play a character with cost 1 for free?',
                playerChoosingOptional: RelativePlayer.Self,
                innerSystem: AbilityHelper.immediateEffects.selectCard({
                    zoneFilter: ZoneName.Hand,
                    cardTypeFilter: CardType.Character,
                    controller: RelativePlayer.Self,
                    cardCondition: (card) => card.hasCost() && card.cost <= 1,
                    immediateEffect: AbilityHelper.immediateEffects.playCardFromHand({
                        playAsType: CardType.Character,
                        adjustCost: { costAdjustType: CostAdjustType.Free },
                    }),
                }),
            }),
        });
    }
}
