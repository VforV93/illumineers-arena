import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Support FOLLOW THE PIG Whenever this character quests, you may return a character card named Hen Wen from your discard to your hand.

export default class TaranPigKeeper extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '15_WHI',
            internalName: 'taran_pig keeper',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[FOLLOW THE PIG] Whenever this character quests, you may return a character card named Hen Wen from your discard to your hand.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Discard,
                cardCondition: (card) => card.isCharacter() && card.title?.toLowerCase() === 'hen wen',
                immediateEffect: AbilityHelper.immediateEffects.returnToHand()
            }
        });
    }
}
