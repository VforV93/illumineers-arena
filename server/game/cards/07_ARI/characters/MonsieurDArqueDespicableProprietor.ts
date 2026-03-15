import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, TargetMode, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: I'VE COME TO COLLECT Whenever this character quests, you may banish chosen item of yours to draw a card.
// flavor_text: I can help you with your problem... for the right price.

export default class MonsieurDArqueDespicableProprietor extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '157_ARI',
            internalName: 'monsieur d\'arque_despicable proprietor',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[I\'VE COME TO COLLECT] Whenever this character quests, you may banish chosen item of yours to draw a card.',
            optional: true,
            targetResolver: {
                canChooseNoCards: true,
                mode: TargetMode.UpTo,
                numCards: 1,
                cardTypeFilter: CardType.Item,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Item,
                immediateEffect: AbilityHelper.immediateEffects.defeat()
            },
            ifYouDo: {
                title: 'Draw a card',
                immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 1 })
            }
        });
    }
}
