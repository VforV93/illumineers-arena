import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, StandardTriggeredAbilityType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: <Shift> 2 {I} (You may pay 2 {I} to play this on top of one of your characters named Omnidroid.) \Enemy Detected\ When you play this character, if you used <Shift> to play it, you may deal 2 damage to chosen character.

export default class OmnidroidV9 extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '184_WIL',
            internalName: 'omnidroid_v.9',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[Enemy Detected] When you play this character, if you used Shift to play it, you may deal 2 damage to chosen character.',
            when: {
                [StandardTriggeredAbilityType.WhenPlayedUsingShift]: true,
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 2 }),
            },
        });
    }
}
