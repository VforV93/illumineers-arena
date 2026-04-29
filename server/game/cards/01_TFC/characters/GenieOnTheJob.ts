import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Evasive (Only characters with Evasive can challenge this character.) DISAPPEAR When you play this character, you may return chosen character to their player's hand.
// flavor_text: Can your friends go 'Abracadabra, let 'er rip' and then make the sucker disappear?

export default class GenieOnTheJob extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '75_TFC',
            internalName: 'genie_on the job',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[DISAPPEAR] When you play this character, you may return chosen character to their player\'s hand.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
        });
    }
}
