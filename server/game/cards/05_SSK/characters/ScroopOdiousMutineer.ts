// rules_text: DO SAY HELLO TO MR. ARROW When you play this character, you may pay 3 to banish chosen damaged character.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class ScroopOdiousMutineer extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '82_SSK',
            internalName: 'scroop_odious mutineer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[DO SAY HELLO TO MR. ARROW] When you play this character, you may pay 3 to banish chosen damaged character.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.payInkCost((context) => ({
                target: context.player,
                amount: 3,
            })),
            ifYouDo: {
                title: 'Banish chosen damaged character.',
                targetResolver: {
                    cardTypeFilter: CardType.Character,
                    controller: WildcardRelativePlayer.Any,
                    zoneFilter: ZoneName.Character,
                    cardCondition: (card) => card.isCharacter() && card.damage > 0,
                    immediateEffect: AbilityHelper.immediateEffects.defeat(),
                },
            },
        });
    }
}
