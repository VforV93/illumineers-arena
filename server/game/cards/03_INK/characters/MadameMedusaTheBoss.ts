import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: THAT TERRIBLE WOMAN When you play this character, banish chosen opposing character with 3 or less.
// flavor_text: Finding lore will be as easy as taking candy from children.

export default class MadameMedusaTheBoss extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '112_INK',
            internalName: 'madame medusa_the boss',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[THAT TERRIBLE WOMAN] When you play this character, banish chosen opposing character with 3 or less strength.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Opponent,
                cardCondition: (card) => card.isCharacter() && card.getStrength() <= 3,
                immediateEffect: AbilityHelper.immediateEffects.defeat(),
            },
        });
    }
}
