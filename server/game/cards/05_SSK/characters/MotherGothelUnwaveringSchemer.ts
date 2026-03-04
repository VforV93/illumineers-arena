// rules_text: THE WORLD IS DARK When you play this character, each opponent chooses one of their characters and returns that card to their hand.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MotherGothelUnwaveringSchemer extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '92_SSK',
            internalName: 'mother gothel_unwavering schemer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[THE WORLD IS DARK] When you play this character, each opponent chooses one of their characters and returns that card to their hand.',
            immediateEffect: AbilityHelper.immediateEffects.selectCard({
                controller: RelativePlayer.Opponent,
                choosingPlayer: RelativePlayer.Opponent,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            }),
        });
    }
}
