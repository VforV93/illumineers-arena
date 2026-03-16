import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: ANOTHER RECITATION Whenever this character quests, you may return chosen damaged character to their player's hand.
// flavor_text: You can't leave yet! Don't you want to hear the ending? —Tweedledee

export default class TweedledeeTweedledumStrangeStorytellers extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '103_ARI',
            internalName: 'tweedledee & tweedledum_strange storytellers',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[ANOTHER RECITATION] Whenever this character quests, you may return chosen damaged character to their player\'s hand.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && (card.damage ?? 0) > 0,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand()
            }
        });
    }
}
