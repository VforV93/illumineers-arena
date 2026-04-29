import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: CHASING THE RABBIT When you play this character, banish her or return another chosen character of yours to your hand. Rush (This character can challenge the turn they're played.)

export default class MadamMimFox extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '46_ROF',
            internalName: 'madam mim_fox',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[CHASING THE RABBIT] When you play this character, banish her or return another chosen character of yours to your hand.',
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
