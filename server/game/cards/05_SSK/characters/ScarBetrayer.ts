// rules_text: LONG LIVE THE KING When you play this character, you may banish chosen character named Mufasa.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class ScarBetrayer extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '109_SSK',
            internalName: 'scar_betrayer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[LONG LIVE THE KING] When you play this character, you may banish chosen character named Mufasa.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.title.toLowerCase() === 'mufasa',
                immediateEffect: AbilityHelper.immediateEffects.defeat()
            }
        });
    }
}
