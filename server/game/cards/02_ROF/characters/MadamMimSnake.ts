import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: JUST YOU WAIT When you play this character, banish her or return another chosen character of yours to your hand.
// flavor_text: I've got you rattled now!

export default class MadamMimSnake extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '49_ROF',
            internalName: 'madam mim_snake',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[JUST YOU WAIT] When you play this character, banish her or return another chosen character of yours to your hand.',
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
