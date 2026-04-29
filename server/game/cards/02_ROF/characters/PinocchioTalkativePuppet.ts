import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: TELLING LIES When you play this character, you may exert chosen opposing character.
// flavor_text: A lie keeps growing and growing until it's as plain as the nose on your face. —Blue Fairy

export default class PinocchioTalkativePuppet extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '58_ROF',
            internalName: 'pinocchio_talkative puppet',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[TELLING LIES] When you play this character, you may exert chosen opposing character.',
            optional: true,
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.exert(),
            },
        });
    }
}
