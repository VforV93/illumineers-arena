import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, TargetMode, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Evasive (Only characters with Evasive can challenge this character.) I WIN, I WIN! When you play this character, banish her or return another 2 chosen characters of yours to your hand.
// flavor_text: Did I say no purple dragons? Did I?

export default class MadamMimPurpleDragon extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '47_ROF',
            internalName: 'madam mim_purple dragon',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[I WIN, I WIN!] When you play this character, banish her or return another 2 chosen characters of yours to your hand.',
            immediateEffect: AbilityHelper.immediateEffects.selectCard({
                mode: TargetMode.Exactly,
                numCards: 2,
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
