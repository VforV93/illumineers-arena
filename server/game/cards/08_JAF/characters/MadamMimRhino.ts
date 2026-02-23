import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: MAKE WAY, COMING THROUGH! When you play this character, banish her or return another chosen character of yours to your hand.
export default class MadamMimRhino extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '69_JAF',
            internalName: 'madam mim_rhino',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[MAKE WAY, COMING THROUGH!] When you play this character, banish her or return another chosen character of yours to your hand.',
            immediateEffect: AbilityHelper.immediateEffects.selectCard({
                controller: RelativePlayer.Self,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                canChooseNoCards: true,
                cardCondition: (card, context) => card.uuid !== context.source.uuid,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            }),
            ifYouDoNot: {
                title: 'Banish her.',
                immediateEffect: AbilityHelper.immediateEffects.defeat(),
            },
        });
    }
}

