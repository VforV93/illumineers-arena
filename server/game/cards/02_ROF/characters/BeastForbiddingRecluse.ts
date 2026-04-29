import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: YOU'RE NOT WELCOME HERE When you play this character, you may deal 1 damage to chosen character.
// flavor_text: Woe to the one who draws his gaze.

export default class BeastForbiddingRecluse extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '171_ROF',
            internalName: 'beast_forbidding recluse',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[YOU\'RE NOT WELCOME HERE] When you play this character, you may deal 1 damage to chosen character.',
            optional: true,
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 1 }),
            },
        });
    }
}
