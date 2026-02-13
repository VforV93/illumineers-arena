import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class MirabelMadrigalMusicallyTalented extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '35_ARI',
            internalName: 'mirabel madrigal_musically talented',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[HER OWN SPECIAL GIFT] Whenever this character quests, you may return a song card with cost 3 or less from your discard to your hand.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Song,
                zoneFilter: ZoneName.Discard,
                controller: RelativePlayer.Self,
                cardCondition: (card) => card.isSong() && card.hasCost() && card.cost <= 3,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand()
            }
        });
    }
}
