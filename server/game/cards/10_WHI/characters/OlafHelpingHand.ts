import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class OlafHelpingHand extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '57_WHI',
            internalName: 'olaf_helping hand'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[SECOND CHANCE] When this character leaves play, you may return chosen character of yours to your hand.',
            when: {
                onCardLeavesPlay: (event, context) => event.card === context.source
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand()
            }
        });
    }
}
