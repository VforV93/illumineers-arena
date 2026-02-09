import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 3 (You may pay 3 to play this on top of one of your characters named Tinker Bell.) HARMLESS DIVERSION When you play this character, exert chosen opposing character with 2 <STRENGTH> or less.

export default class TinkerBellTemperamentalFairy extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '115_WHI',
            internalName: 'tinker bell_temperamental fairy',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[HARMLESS DIVERSION] When you play this character, exert chosen opposing character with 2 <STRENGTH> or less.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && card.getStrength() <= 2,
                immediateEffect: AbilityHelper.immediateEffects.exert()
            }
        });
    }
}
